// ARTÍFICE · controles táctiles: joystick a la izquierda, deslizar a la derecha para mirar,
// y botones grandes de SALTAR y CORRER. Dibuja con IMGUI (sin prefabs), así el proyecto se arma solo desde código.
using System.Collections.Generic;
using UnityEngine;

namespace Artifice
{
    public class ControlTactil : MonoBehaviour
    {
        public static Vector2 Mover { get; private set; }
        public static Vector2 Mirar { get; private set; }
        public static bool Correr { get; private set; }

        static bool saltoPendiente;
        public static bool ConsumirSalto()
        {
            bool s = saltoPendiente;
            saltoPendiente = false;
            return s;
        }

        // Zonas en píxeles de pantalla (origen arriba a la izquierda, como IMGUI)
        float Escala => Mathf.Max(1f, Screen.dpi > 0 ? Screen.dpi / 160f : Screen.height / 400f);
        float RadioJoy => 70f * Escala;
        Rect BotonSalto => new Rect(Screen.width - 130f * Escala, Screen.height - 130f * Escala, 100f * Escala, 100f * Escala);
        Rect BotonCorrer => new Rect(Screen.width - 250f * Escala, Screen.height - 110f * Escala, 90f * Escala, 80f * Escala);

        int dedoJoy = -1, dedoMirar = -1;
        Vector2 centroJoy, posJoy, ultimoMirar;
        readonly HashSet<int> dedosBoton = new HashSet<int>();
        Texture2D circulo;
        GUIStyle estiloBoton;

        void Awake()
        {
            circulo = CrearCirculo(128);
            Input.multiTouchEnabled = true;
        }

        void Update()
        {
            Vector2 mirar = Vector2.zero;
            Vector2 mover = Vector2.zero;

            for (int k = 0; k < Input.touchCount; k++)
            {
                Touch t = Input.GetTouch(k);
                Vector2 p = new Vector2(t.position.x, Screen.height - t.position.y); // a coordenadas de IMGUI

                if (t.phase == TouchPhase.Began)
                {
                    if (BotonSalto.Contains(p)) { saltoPendiente = true; dedosBoton.Add(t.fingerId); continue; }
                    if (BotonCorrer.Contains(p)) { Correr = !Correr; dedosBoton.Add(t.fingerId); continue; }
                    if (p.x < Screen.width * 0.45f && dedoJoy < 0)
                    {
                        dedoJoy = t.fingerId;
                        centroJoy = p;
                        posJoy = p;
                    }
                    else if (dedoMirar < 0)
                    {
                        dedoMirar = t.fingerId;
                        ultimoMirar = p;
                    }
                }

                bool termina = t.phase == TouchPhase.Ended || t.phase == TouchPhase.Canceled;

                if (t.fingerId == dedoJoy)
                {
                    posJoy = p;
                    if (termina) dedoJoy = -1;
                }
                else if (t.fingerId == dedoMirar)
                {
                    Vector2 delta = p - ultimoMirar;
                    ultimoMirar = p;
                    // en IMGUI la y crece hacia abajo: deslizar hacia arriba = mirar arriba
                    mirar += new Vector2(delta.x, -delta.y) / Escala;
                    if (termina) dedoMirar = -1;
                }

                if (termina) dedosBoton.Remove(t.fingerId);
            }

            if (dedoJoy >= 0)
            {
                Vector2 d = posJoy - centroJoy;
                Vector2 v = Vector2.ClampMagnitude(d / RadioJoy, 1f);
                mover = new Vector2(v.x, -v.y);
            }

            Mover = mover;
            Mirar = mirar;
        }

        void OnGUI()
        {
            if (estiloBoton == null)
            {
                estiloBoton = new GUIStyle(GUI.skin.label)
                {
                    alignment = TextAnchor.MiddleCenter,
                    fontStyle = FontStyle.Bold,
                    fontSize = Mathf.RoundToInt(15 * Escala)
                };
                estiloBoton.normal.textColor = Color.white;
            }

            Color antes = GUI.color;

            // joystick
            if (dedoJoy >= 0)
            {
                GUI.color = new Color(1, 1, 1, 0.22f);
                float r = RadioJoy;
                GUI.DrawTexture(new Rect(centroJoy.x - r, centroJoy.y - r, r * 2, r * 2), circulo);
                Vector2 d = Vector2.ClampMagnitude(posJoy - centroJoy, r);
                GUI.color = new Color(1, 1, 1, 0.55f);
                float rk = r * 0.45f;
                GUI.DrawTexture(new Rect(centroJoy.x + d.x - rk, centroJoy.y + d.y - rk, rk * 2, rk * 2), circulo);
            }
            else
            {
                GUI.color = new Color(1, 1, 1, 0.12f);
                float r = RadioJoy;
                GUI.DrawTexture(new Rect(40 * Escala, Screen.height - 40 * Escala - r * 2, r * 2, r * 2), circulo);
            }

            // botones
            GUI.color = new Color(0, 0, 0, 0.35f);
            GUI.DrawTexture(BotonSalto, circulo);
            GUI.color = Correr ? new Color(0.95f, 0.75f, 0.2f, 0.6f) : new Color(0, 0, 0, 0.35f);
            GUI.DrawTexture(BotonCorrer, circulo);
            GUI.color = antes;
            GUI.Label(BotonSalto, "SALTAR", estiloBoton);
            GUI.Label(BotonCorrer, "CORRER", estiloBoton);
        }

        static Texture2D CrearCirculo(int n)
        {
            var t = new Texture2D(n, n, TextureFormat.RGBA32, false);
            float r = n / 2f;
            var px = new Color32[n * n];
            for (int y = 0; y < n; y++)
                for (int x = 0; x < n; x++)
                {
                    float d = Vector2.Distance(new Vector2(x + 0.5f, y + 0.5f), new Vector2(r, r));
                    byte a = (byte)(Mathf.Clamp01(r - d) * 255);
                    px[y * n + x] = new Color32(255, 255, 255, a);
                }
            t.SetPixels32(px);
            t.Apply();
            return t;
        }
    }
}
