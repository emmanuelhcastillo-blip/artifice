// ARTÍFICE · medidor de rendimiento dentro del juego.
// Muestra FPS, el peor fotograma y la memoria, y el botón "Copiar informe" copia todo al portapapeles
// para pegarlo en el chat con Claude.
using System.Text;
using UnityEngine;
using UnityEngine.Profiling;

namespace Artifice
{
    public class Medidor : MonoBehaviour
    {
        const int N = 240; // unos 4 s a 60 FPS
        readonly float[] tiempos = new float[N];
        int pos, llenos;
        float siguienteTexto;
        string linea = "";
        string aviso = "";
        float avisoHasta;
        GUIStyle estilo, estiloBoton;
        float inicio;
        int tirones; // fotogramas de más de 50 ms desde el arranque

        public Jugador jugador;

        void Start()
        {
            inicio = Time.realtimeSinceStartup;
        }

        void Update()
        {
            float dt = Time.unscaledDeltaTime;
            tiempos[pos] = dt;
            pos = (pos + 1) % N;
            if (llenos < N) llenos++;
            if (dt > 0.05f && Time.realtimeSinceStartup - inicio > 5f) tirones++;

            if (Time.unscaledTime > siguienteTexto)
            {
                siguienteTexto = Time.unscaledTime + 0.5f;
                Calcular(out float fps, out float peorMs);
                linea = $"{fps:0} FPS · peor {peorMs:0} ms · {MemoriaMB():0} MB";
            }
        }

        void Calcular(out float fps, out float peorMs)
        {
            float suma = 0, peor = 0;
            for (int k = 0; k < llenos; k++)
            {
                suma += tiempos[k];
                if (tiempos[k] > peor) peor = tiempos[k];
            }
            fps = llenos > 0 && suma > 0 ? llenos / suma : 0;
            peorMs = peor * 1000f;
        }

        static float MemoriaMB()
        {
            return Profiler.GetTotalAllocatedMemoryLong() / (1024f * 1024f);
        }

        public string Informe()
        {
            Calcular(out float fps, out float peorMs);
            var mundo = MundoMatanzas.Instancia;
            var sb = new StringBuilder();
            sb.AppendLine("ARTÍFICE · informe de rendimiento");
            sb.AppendLine($"Versión: {Application.version} (Unity {Application.unityVersion})");
            sb.AppendLine($"Teléfono: {SystemInfo.deviceModel}");
            sb.AppendLine($"Gráficos: {SystemInfo.graphicsDeviceName} · {SystemInfo.graphicsDeviceType}");
            sb.AppendLine($"Memoria del teléfono: {SystemInfo.systemMemorySize} MB");
            sb.AppendLine($"Pantalla: {Screen.width}×{Screen.height}");
            sb.AppendLine($"FPS (últimos 4 s): {fps:0.0}");
            sb.AppendLine($"Peor fotograma: {peorMs:0} ms");
            sb.AppendLine($"Tirones de más de 50 ms desde el arranque: {tirones}");
            sb.AppendLine($"Memoria del juego: {MemoriaMB():0} MB");
            sb.AppendLine($"Tiempo de juego: {Time.realtimeSinceStartup:0} s");
            if (mundo != null) sb.AppendLine($"Teselas cargadas: {mundo.TeselasVisibles}");
            if (jugador != null)
            {
                var p = jugador.transform.position;
                sb.AppendLine($"Posición: {p.x:0}, {p.y:0}, {p.z:0}");
            }
            return sb.ToString();
        }

        void OnGUI()
        {
            float e = Mathf.Max(1f, Screen.dpi > 0 ? Screen.dpi / 160f : Screen.height / 400f);
            if (estilo == null)
            {
                estilo = new GUIStyle(GUI.skin.label) { fontSize = Mathf.RoundToInt(12 * e), fontStyle = FontStyle.Bold };
                estilo.normal.textColor = Color.white;
                estiloBoton = new GUIStyle(GUI.skin.button) { fontSize = Mathf.RoundToInt(12 * e) };
            }

            var mundo = MundoMatanzas.Instancia;
            string estado = mundo != null && !string.IsNullOrEmpty(mundo.Estado) ? mundo.Estado : "";
            if (jugador != null && !jugador.Activo && string.IsNullOrEmpty(estado)) estado = "Preparando la ciudad…";

            GUI.Label(new Rect(12 * e, 8 * e, 420 * e, 22 * e), linea, estilo);
            if (GUI.Button(new Rect(12 * e, 30 * e, 130 * e, 30 * e), "Copiar informe", estiloBoton))
            {
                GUIUtility.systemCopyBuffer = Informe();
                aviso = "Informe copiado. Pégalo en el chat.";
                avisoHasta = Time.unscaledTime + 3f;
            }
            if (Time.unscaledTime < avisoHasta) GUI.Label(new Rect(150 * e, 34 * e, 320 * e, 22 * e), aviso, estilo);

            if (!string.IsNullOrEmpty(estado))
            {
                var centro = new GUIStyle(estilo) { alignment = TextAnchor.MiddleCenter, fontSize = Mathf.RoundToInt(18 * e) };
                GUI.Label(new Rect(0, Screen.height * 0.45f, Screen.width, 40 * e), estado, centro);
            }
        }
    }
}
