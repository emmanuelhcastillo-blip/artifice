// ARTÍFICE · la Matanzas real a partir de OpenStreetMap y el relieve SRTM (datos en StreamingAssets/mundo,
// los mismos que usa la versión HTML; licencias en CREDITOS.md).
// Fase 0: relieve, calles con aceras, ríos, parques y plazas, y edificios extruidos desde su huella real.
// En la fase 1 los edificios genéricos se cambian por el kit de piezas modelado en Blender.
//
// Coordenadas: el mapa usa x hacia el este y z hacia el SUR, en decímetros dentro de los paquetes.
// En Unity: x = este, y = arriba, z = NORTE  →  unity.z = -mapa.z.
using System;
using System.Collections;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
using UnityEngine.Networking;

namespace Artifice
{
    public class MundoMatanzas : MonoBehaviour
    {
        public static MundoMatanzas Instancia { get; private set; }

        public bool Listo { get; private set; }
        public string Estado { get; private set; } = "Cargando Matanzas…";
        public int TeselasVisibles => teselas.Count;

        // Radio de carga en teselas de 256 m alrededor del jugador (2 = 5×5 teselas, unos 1,2 km de lado).
        public int radio = 2;

        int X0, Z0, NX, NZ, REJ = 20, TES = 256, PQ = 4;
        short[] alt;
        readonly HashSet<string> paqs = new HashSet<string>();
        readonly Dictionary<string, Dictionary<string, object>> paquetes = new Dictionary<string, Dictionary<string, object>>();
        readonly HashSet<string> cargando = new HashSet<string>();
        readonly Dictionary<Vector2Int, GameObject> teselas = new Dictionary<Vector2Int, GameObject>();
        Transform objetivo;
        Material[] mats;

        // Submallas (un material cada una)
        const int SUELO = 0, CALLE = 1, ACERA = 2, HIERBA = 3, PARED = 4, TECHO = 5, AGUA = 6, PLAZA = 7, NSUB = 8;

        static readonly Color32[] PARED_COL =
        {
            new Color32(0xee, 0xe8, 0xd8, 255), new Color32(0xf3, 0xf0, 0xe8, 255), new Color32(0xc9, 0xdc, 0xcd, 255),
            new Color32(0xbf, 0xd3, 0xdf, 255), new Color32(0xe9, 0xcb, 0xb6, 255), new Color32(0xe7, 0xd3, 0x91, 255),
            new Color32(0xdc, 0xaa, 0xa3, 255), new Color32(0xaa, 0xc5, 0xd6, 255), new Color32(0xf0, 0xdd, 0xb0, 255),
            new Color32(0xd8, 0xe0, 0xc6, 255), new Color32(0xe2, 0xc4, 0xc4, 255), new Color32(0xcf, 0xd8, 0xd0, 255)
        };

        void Awake()
        {
            Instancia = this;
            CrearMateriales();
        }

        public void Seguir(Transform t)
        {
            objetivo = t;
        }

        // ---------- materiales ----------
        void CrearMateriales()
        {
            Shader sh = Resources.Load<Shader>("Shaders/ArtificeMundo");
            if (sh == null) sh = Shader.Find("Artifice/Mundo");
            if (sh == null) sh = Shader.Find("Standard");
            mats = new Material[NSUB];
            mats[SUELO] = Mat(sh, "tierra", new Color(0.86f, 0.82f, 0.74f), 0.12f, 0.05f);
            mats[CALLE] = Mat(sh, "asfalto", new Color(0.78f, 0.78f, 0.76f), 0.2f, 0.1f);
            mats[ACERA] = Mat(sh, "losa", new Color(0.92f, 0.9f, 0.86f), 0.5f, 0.1f);
            mats[HIERBA] = Mat(sh, "hierba", Color.white, 0.18f, 0.05f);
            mats[PARED] = Mat(sh, "yeso_manchado", Color.white, 0.35f, 0.08f);
            mats[TECHO] = Mat(sh, "hormigon_gastado", new Color(0.8f, 0.78f, 0.75f), 0.3f, 0.05f);
            mats[AGUA] = Mat(sh, null, new Color(0.25f, 0.5f, 0.58f), 1f, 0.85f);
            mats[PLAZA] = Mat(sh, "adoquin", new Color(0.95f, 0.92f, 0.86f), 0.45f, 0.1f);
        }

        static Material Mat(Shader sh, string tex, Color tinte, float escala, float brillo)
        {
            var m = new Material(sh);
            if (tex != null)
            {
                var t = Resources.Load<Texture2D>("Texturas/" + tex);
                if (t != null)
                {
                    t.wrapMode = TextureWrapMode.Repeat;
                    t.anisoLevel = 4;
                    m.SetTexture("_MainTex", t);
                }
            }
            m.SetColor("_Color", tinte);
            if (m.HasProperty("_Escala")) m.SetFloat("_Escala", escala);
            if (m.HasProperty("_Brillo")) m.SetFloat("_Brillo", brillo);
            return m;
        }

        // ---------- carga ----------
        IEnumerator Start()
        {
            byte[] bIndice = null, bRelieve = null;
            yield return LeerArchivo("mundo/indice.json", b => bIndice = b);
            yield return LeerArchivo("mundo/relieve.bin", b => bRelieve = b);
            if (bIndice == null || bRelieve == null)
            {
                Estado = "No se pudo leer el mapa de Matanzas";
                yield break;
            }

            var ind = MiniJson.Leer(System.Text.Encoding.UTF8.GetString(bIndice)) as Dictionary<string, object>;
            var rel = MiniJson.Lis(ind["relieve"]);
            X0 = (int)MiniJson.Num(rel[0]); Z0 = (int)MiniJson.Num(rel[1]);
            NX = (int)MiniJson.Num(rel[2]); NZ = (int)MiniJson.Num(rel[3]);
            REJ = (int)MiniJson.Num(ind["rej"], 20);
            TES = (int)MiniJson.Num(ind["tes"], 256);
            PQ = (int)MiniJson.Num(ind["paquete"], 4);
            foreach (var p in MiniJson.Lis(ind["paquetes"])) paqs.Add(MiniJson.Tex(p));

            alt = new short[bRelieve.Length / 2];
            Buffer.BlockCopy(bRelieve, 0, alt, 0, alt.Length * 2);
            Listo = true;
            Estado = "";

            while (true)
            {
                if (objetivo != null) yield return ActualizarTeselas();
                yield return new WaitForSeconds(0.25f);
            }
        }

        public static IEnumerator LeerArchivo(string relativo, Action<byte[]> listo)
        {
            string ruta = Path.Combine(Application.streamingAssetsPath, relativo);
            if (ruta.Contains("://"))
            {
                using (var req = UnityWebRequest.Get(ruta))
                {
                    yield return req.SendWebRequest();
                    listo(req.result == UnityWebRequest.Result.Success ? req.downloadHandler.data : null);
                }
            }
            else
            {
                listo(File.Exists(ruta) ? File.ReadAllBytes(ruta) : null);
            }
        }

        // ---------- relieve ----------
        float H(int i, int j)
        {
            i = Mathf.Clamp(i, 0, NX - 1);
            j = Mathf.Clamp(j, 0, NZ - 1);
            float h = alt[j * NX + i] * 0.1f;
            return h < 0.5f ? -2.6f : h;
        }

        // Altura del suelo en coordenadas del MAPA (x este, z sur), en metros.
        public float AlturaMapa(float x, float z)
        {
            if (!Listo) return 0;
            float fi = (x - X0) / REJ, fj = (z - Z0) / REJ;
            int i = Mathf.FloorToInt(fi), j = Mathf.FloorToInt(fj);
            float u = fi - i, v = fj - j;
            float a = Mathf.Lerp(H(i, j), H(i + 1, j), u);
            float b = Mathf.Lerp(H(i, j + 1), H(i + 1, j + 1), u);
            return Mathf.Lerp(a, b, v);
        }

        // Altura del suelo para una posición de Unity.
        public float Altura(Vector3 p)
        {
            return AlturaMapa(p.x, -p.z);
        }

        // ---------- teselas ----------
        IEnumerator ActualizarTeselas()
        {
            Vector3 p = objetivo.position;
            int cx = Mathf.FloorToInt(p.x / TES), cz = Mathf.FloorToInt(-p.z / TES);

            // quitar las lejanas
            var quitar = new List<Vector2Int>();
            foreach (var kv in teselas)
                if (Mathf.Abs(kv.Key.x - cx) > radio + 1 || Mathf.Abs(kv.Key.y - cz) > radio + 1) quitar.Add(kv.Key);
            foreach (var k in quitar)
            {
                var go = teselas[k];
                teselas.Remove(k);
                if (go != null)
                {
                    var mf = go.GetComponent<MeshFilter>();
                    if (mf != null && mf.sharedMesh != null) Destroy(mf.sharedMesh);
                    Destroy(go);
                }
            }

            // construir las que faltan, de la más cercana a la más lejana, una por fotograma
            for (int r = 0; r <= radio; r++)
            {
                for (int dz = -r; dz <= r; dz++)
                {
                    for (int dx = -r; dx <= r; dx++)
                    {
                        if (Mathf.Max(Mathf.Abs(dx), Mathf.Abs(dz)) != r) continue;
                        var k = new Vector2Int(cx + dx, cz + dz);
                        if (teselas.ContainsKey(k)) continue;
                        var datos = DatosTesela(k.x, k.y, out bool esperar);
                        if (esperar) continue;
                        teselas[k] = ConstruirTesela(k.x, k.y, datos);
                        yield return null;
                    }
                }
            }
        }

        Dictionary<string, object> DatosTesela(int kx, int kz, out bool esperar)
        {
            esperar = false;
            int px = Mathf.FloorToInt((float)kx / PQ), pz = Mathf.FloorToInt((float)kz / PQ);
            string pk = px + "_" + pz;
            if (!paqs.Contains(pk)) return null;
            if (!paquetes.TryGetValue(pk, out var paq))
            {
                esperar = true;
                if (!cargando.Contains(pk))
                {
                    cargando.Add(pk);
                    StartCoroutine(CargarPaquete(pk));
                }
                return null;
            }
            if (paq != null && paq.TryGetValue(kx + "_" + kz, out var t)) return t as Dictionary<string, object>;
            return null;
        }

        IEnumerator CargarPaquete(string pk)
        {
            byte[] b = null;
            yield return LeerArchivo("mundo/t/" + pk + ".json", x => b = x);
            Dictionary<string, object> d = null;
            if (b != null) d = MiniJson.Leer(System.Text.Encoding.UTF8.GetString(b)) as Dictionary<string, object>;
            paquetes[pk] = d ?? new Dictionary<string, object>();
            cargando.Remove(pk);
        }

        // ---------- construcción de mallas ----------
        class Malla
        {
            public readonly List<Vector3> v = new List<Vector3>();
            public readonly List<Color32> c = new List<Color32>();
            public readonly List<int>[] t = new List<int>[NSUB];

            public Malla()
            {
                for (int k = 0; k < NSUB; k++) t[k] = new List<int>();
            }

            public int V(Vector3 p, Color32 col)
            {
                v.Add(p);
                c.Add(col);
                return v.Count - 1;
            }

            // Triángulo con la cara visible hacia "normal".
            public void Tri(int sub, int a, int b, int d, Vector3 normal)
            {
                Vector3 n = Vector3.Cross(v[b] - v[a], v[d] - v[a]);
                if (Vector3.Dot(n, normal) >= 0) { t[sub].Add(a); t[sub].Add(b); t[sub].Add(d); }
                else { t[sub].Add(a); t[sub].Add(d); t[sub].Add(b); }
            }

            public void Quad(int sub, int a, int b, int c2, int d, Vector3 normal)
            {
                Tri(sub, a, b, c2, normal);
                Tri(sub, a, c2, d, normal);
            }
        }

        static Vector3 U(float xMapa, float y, float zMapa)
        {
            return new Vector3(xMapa, y, -zMapa);
        }

        static float Hash(float x, float z, int s)
        {
            unchecked
            {
                int h = (int)(x * 7) * 73856093 ^ (int)(z * 7) * 19349663 ^ s * 83492791;
                h ^= h >> 13; h *= 0x5bd1e995; h ^= h >> 15;
                return (h & 0x7fffffff) / (float)int.MaxValue;
            }
        }

        GameObject ConstruirTesela(int kx, int kz, Dictionary<string, object> d)
        {
            var m = new Malla();
            float x0 = kx * TES, z0 = kz * TES;

            Suelo(m, x0, z0);
            if (d != null)
            {
                Areas(m, d);
                Rios(m, d);
                Calles(m, d);
                Edificios(m, d);
            }

            var mesh = new Mesh { name = "tesela " + kx + "," + kz };
            mesh.indexFormat = UnityEngine.Rendering.IndexFormat.UInt32;
            mesh.SetVertices(m.v);
            mesh.SetColors(m.c);
            mesh.subMeshCount = NSUB;
            for (int k = 0; k < NSUB; k++) mesh.SetTriangles(m.t[k], k, false);
            mesh.RecalculateNormals();
            mesh.RecalculateBounds();

            var go = new GameObject(mesh.name);
            go.transform.SetParent(transform, false);
            go.AddComponent<MeshFilter>().sharedMesh = mesh;
            var mr = go.AddComponent<MeshRenderer>();
            mr.sharedMaterials = mats;
            go.AddComponent<MeshCollider>().sharedMesh = mesh;
            return go;
        }

        void Suelo(Malla m, float x0, float z0)
        {
            const int N = 32;
            float paso = TES / (float)N;
            int b = m.v.Count;
            bool mar = false;
            for (int j = 0; j <= N; j++)
            {
                for (int i = 0; i <= N; i++)
                {
                    float x = x0 + i * paso, z = z0 + j * paso, h = AlturaMapa(x, z);
                    if (h < 0) mar = true;
                    float k = 0.92f + Hash(x, z, 1) * 0.08f;
                    m.V(U(x, h, z), new Color(k, k * 0.98f, k * 0.94f));
                }
            }
            for (int j = 0; j < N; j++)
                for (int i = 0; i < N; i++)
                {
                    int a = b + j * (N + 1) + i;
                    m.Quad(SUELO, a, a + 1, a + N + 2, a + N + 1, Vector3.up);
                }

            if (mar)
            {
                Color32 c = new Color32(255, 255, 255, 255);
                int a = m.V(U(x0, 0, z0), c), b2 = m.V(U(x0 + TES, 0, z0), c);
                int c2 = m.V(U(x0 + TES, 0, z0 + TES), c), d = m.V(U(x0, 0, z0 + TES), c);
                m.Quad(AGUA, a, b2, c2, d, Vector3.up);
            }
        }

        static List<Vector2> Puntos(List<object> l)
        {
            var p = new List<Vector2>();
            if (l == null) return p;
            for (int k = 0; k + 1 < l.Count; k += 2)
                p.Add(new Vector2((float)MiniJson.Num(l[k]) * 0.1f, (float)MiniJson.Num(l[k + 1]) * 0.1f));
            if (p.Count > 2 && (p[0] - p[p.Count - 1]).sqrMagnitude < 0.01f) p.RemoveAt(p.Count - 1);
            return p;
        }

        void Poligono(Malla m, int sub, List<Vector2> p, float alzado, Color32 col)
        {
            if (p.Count < 3) return;
            // en Unity z va al norte: se invierte z para triangular en el plano de Unity
            var q = new List<Vector2>(p.Count);
            foreach (var v in p) q.Add(new Vector2(v.x, -v.y));
            var tri = Triangulador.Triangular(q);
            int b = m.v.Count;
            foreach (var v in p) m.V(U(v.x, AlturaMapa(v.x, v.y) + alzado, v.y), col);
            for (int k = 0; k + 2 < tri.Count; k += 3) m.Tri(sub, b + tri[k], b + tri[k + 1], b + tri[k + 2], Vector3.up);
        }

        void Areas(Malla m, Dictionary<string, object> d)
        {
            if (!d.TryGetValue("a", out var o)) return;
            foreach (var it in MiniJson.Lis(o))
            {
                var a = MiniJson.Lis(it);
                if (a == null || a.Count < 2) continue;
                string tipo = MiniJson.Tex(a[0]);
                var p = Puntos(MiniJson.Lis(a[1]));
                switch (tipo)
                {
                    case "parque": Poligono(m, HIERBA, p, 0.05f, new Color(0.85f, 0.95f, 0.75f)); break;
                    case "hierba": case "cancha": Poligono(m, HIERBA, p, 0.04f, new Color(0.9f, 0.95f, 0.8f)); break;
                    case "bosque": case "monte": case "humedal": Poligono(m, HIERBA, p, 0.04f, new Color(0.72f, 0.82f, 0.62f)); break;
                    case "plaza": case "cementerio": Poligono(m, PLAZA, p, 0.05f, new Color(1f, 0.97f, 0.92f)); break;
                    case "parqueo": Poligono(m, CALLE, p, 0.04f, new Color(0.85f, 0.85f, 0.85f)); break;
                    case "playa": Poligono(m, PLAZA, p, 0.04f, new Color(1f, 0.92f, 0.72f)); break;
                    case "agua": Poligono(m, AGUA, p, 0.08f, Color.white); break;
                }
            }
        }

        void Cinta(Malla m, int sub, List<Vector2> p, float desde, float hasta, float alzado, float minY, Color32 col)
        {
            for (int k = 0; k + 1 < p.Count; k++)
            {
                Vector2 a = p[k], b = p[k + 1], dir = b - a;
                float l = dir.magnitude;
                if (l < 0.01f) continue;
                Vector2 n = new Vector2(-dir.y, dir.x) / l;
                Vector2 a1 = a + n * desde, a2 = a + n * hasta, b1 = b + n * desde, b2 = b + n * hasta;
                float ya = Mathf.Max(AlturaMapa(a.x, a.y), minY) + alzado;
                float yb = Mathf.Max(AlturaMapa(b.x, b.y), minY) + alzado;
                int i0 = m.V(U(a1.x, ya, a1.y), col), i1 = m.V(U(a2.x, ya, a2.y), col);
                int i2 = m.V(U(b2.x, yb, b2.y), col), i3 = m.V(U(b1.x, yb, b1.y), col);
                m.Quad(sub, i0, i1, i2, i3, Vector3.up);
            }
        }

        void Rios(Malla m, Dictionary<string, object> d)
        {
            if (!d.TryGetValue("r", out var o)) return;
            foreach (var it in MiniJson.Lis(o))
            {
                var r = MiniJson.Lis(it);
                if (r == null || r.Count < 3) continue;
                float w = Mathf.Max(3f, (float)MiniJson.Num(r[0]) * 0.1f);
                Cinta(m, AGUA, Puntos(MiniJson.Lis(r[2])), -w / 2, w / 2, 0.1f, -10f, Color.white);
            }
        }

        void Calles(Malla m, Dictionary<string, object> d)
        {
            if (!d.TryGetValue("c", out var o)) return;
            foreach (var it in MiniJson.Lis(o))
            {
                var c = MiniJson.Lis(it);
                if (c == null || c.Count < 8) continue;
                int tipo = (int)MiniJson.Num(c[0]);
                float w = Mathf.Max(2.2f, (float)MiniJson.Num(c[1]) * 0.1f);
                bool puente = MiniJson.Num(c[3]) == 1;
                bool acera = MiniJson.Num(c[5]) == 1;
                var p = Puntos(MiniJson.Lis(c[7]));
                if (p.Count < 2) continue;
                float minY = puente ? 3f : -10f;
                if (tipo == 99)
                {
                    // línea de tren: banda de balasto oscuro
                    Cinta(m, CALLE, p, -1.5f, 1.5f, 0.08f, minY, new Color(0.55f, 0.5f, 0.45f));
                    continue;
                }
                Cinta(m, CALLE, p, -w / 2, w / 2, 0.06f, minY, Color.white);
                if (acera)
                {
                    Cinta(m, ACERA, p, w / 2, w / 2 + 1.7f, 0.17f, minY, Color.white);
                    Cinta(m, ACERA, p, -w / 2 - 1.7f, -w / 2, 0.17f, minY, Color.white);
                }
            }
        }

        void Edificios(Malla m, Dictionary<string, object> d)
        {
            if (!d.TryGetValue("e", out var o)) return;
            foreach (var it in MiniJson.Lis(o))
            {
                var e = MiniJson.Lis(it);
                if (e == null || e.Count < 5) continue;
                var p = Puntos(MiniJson.Lis(e[4]));
                if (p.Count < 3) continue;

                float alto = Mathf.Max(2.6f, (float)MiniJson.Num(e[0]) * 0.1f);
                float baseY = float.MaxValue;
                Vector2 centro = Vector2.zero;
                foreach (var v in p)
                {
                    baseY = Mathf.Min(baseY, AlturaMapa(v.x, v.y));
                    centro += v;
                }
                centro /= p.Count;
                float y0 = baseY - 0.5f, y1 = baseY + alto;

                Color32 pared = PARED_COL[(int)(Hash(centro.x, centro.y, 2) * PARED_COL.Length) % PARED_COL.Length];
                float g = 0.9f + Hash(centro.x, centro.y, 3) * 0.12f;
                Color pc = pared;
                pared = new Color(pc.r * g, pc.g * g, pc.b * g);
                Color32 abajo = new Color(pc.r * g * 0.72f, pc.g * g * 0.72f, pc.b * g * 0.72f);

                // paredes (la cara se orienta hacia fuera del centro de la huella)
                for (int k = 0; k < p.Count; k++)
                {
                    Vector2 a = p[k], b = p[(k + 1) % p.Count];
                    Vector2 mid = (a + b) * 0.5f, haciaFuera = mid - centro;
                    Vector3 nU = new Vector3(haciaFuera.x, 0, -haciaFuera.y);
                    int i0 = m.V(U(a.x, y0, a.y), abajo), i1 = m.V(U(b.x, y0, b.y), abajo);
                    int i2 = m.V(U(b.x, y1, b.y), pared), i3 = m.V(U(a.x, y1, a.y), pared);
                    m.Quad(PARED, i0, i1, i2, i3, nU);
                }

                // techo plano (azotea)
                var q = new List<Vector2>(p.Count);
                foreach (var v in p) q.Add(new Vector2(v.x, -v.y));
                var tri = Triangulador.Triangular(q);
                int bt = m.v.Count;
                Color32 techo = new Color(0.85f * g, 0.83f * g, 0.8f * g);
                foreach (var v in p) m.V(U(v.x, y1, v.y), techo);
                for (int k = 0; k + 2 < tri.Count; k += 3) m.Tri(TECHO, bt + tri[k], bt + tri[k + 1], bt + tri[k + 2], Vector3.up);
            }
        }
    }
}
