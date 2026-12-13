// ARTÍFICE · triangulación de polígonos planos (techos, parques, plazas) por recorte de orejas.
// Los huecos se ignoran en esta fase; si un polígono sale raro se usa un abanico como respaldo.
using System.Collections.Generic;
using UnityEngine;

namespace Artifice
{
    public static class Triangulador
    {
        // Devuelve índices (de 3 en 3) sobre la lista de puntos, en sentido antihorario visto desde arriba (+Y).
        public static List<int> Triangular(List<Vector2> p)
        {
            var res = new List<int>();
            int n = p.Count;
            if (n < 3) return res;

            var idx = new List<int>(n);
            if (Area(p) > 0) for (int k = 0; k < n; k++) idx.Add(k);
            else for (int k = n - 1; k >= 0; k--) idx.Add(k);

            int guardia = n * n + 10;
            while (idx.Count > 3 && guardia-- > 0)
            {
                bool recortada = false;
                for (int k = 0; k < idx.Count; k++)
                {
                    int a = idx[(k + idx.Count - 1) % idx.Count];
                    int b = idx[k];
                    int c = idx[(k + 1) % idx.Count];
                    if (!EsOreja(p, idx, a, b, c)) continue;
                    res.Add(a); res.Add(b); res.Add(c);
                    idx.RemoveAt(k);
                    recortada = true;
                    break;
                }
                if (!recortada) break;
            }
            if (idx.Count == 3)
            {
                res.Add(idx[0]); res.Add(idx[1]); res.Add(idx[2]);
            }
            else if (idx.Count > 3)
            {
                for (int k = 1; k + 1 < idx.Count; k++)
                {
                    res.Add(idx[0]); res.Add(idx[k]); res.Add(idx[k + 1]);
                }
            }
            return res;
        }

        static float Area(List<Vector2> p)
        {
            float a = 0;
            for (int k = 0, j = p.Count - 1; k < p.Count; j = k++)
                a += p[j].x * p[k].y - p[k].x * p[j].y;
            return a * 0.5f;
        }

        static float Cruz(Vector2 a, Vector2 b, Vector2 c)
        {
            return (b.x - a.x) * (c.y - a.y) - (b.y - a.y) * (c.x - a.x);
        }

        static bool EsOreja(List<Vector2> p, List<int> idx, int a, int b, int c)
        {
            if (Cruz(p[a], p[b], p[c]) <= 1e-6f) return false;
            for (int k = 0; k < idx.Count; k++)
            {
                int v = idx[k];
                if (v == a || v == b || v == c) continue;
                if (Dentro(p[v], p[a], p[b], p[c])) return false;
            }
            return true;
        }

        static bool Dentro(Vector2 q, Vector2 a, Vector2 b, Vector2 c)
        {
            return Cruz(a, b, q) >= 0 && Cruz(b, c, q) >= 0 && Cruz(c, a, q) >= 0;
        }
    }
}
