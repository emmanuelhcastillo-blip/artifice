// ARTÍFICE · arranque. Todo el juego se arma desde código al cargar la escena, así el proyecto
// no depende de prefabs ni de abrir el editor de Unity.
using UnityEngine;
using UnityEngine.Rendering;

namespace Artifice
{
    public static class Arranque
    {
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Iniciar()
        {
            if (Object.FindAnyObjectByType<Juego>() != null) return;
            new GameObject("ARTIFICE").AddComponent<Juego>();
        }
    }

    public class Juego : MonoBehaviour
    {
        // Parque de la Libertad (centro de Matanzas), en coordenadas de Unity: x este, z norte.
        static readonly Vector3 APARICION = new Vector3(-90f, 40f, -31f);

        void Awake()
        {
            DontDestroyOnLoad(gameObject);

            Application.targetFrameRate = 60;
            QualitySettings.vSyncCount = 0;
            Screen.sleepTimeout = SleepTimeout.NeverSleep;
            Screen.autorotateToLandscapeLeft = true;
            Screen.autorotateToLandscapeRight = true;
            Screen.autorotateToPortrait = false;
            Screen.autorotateToPortraitUpsideDown = false;
            Screen.orientation = ScreenOrientation.AutoRotation;

            QualitySettings.shadows = ShadowQuality.All;
            QualitySettings.shadowResolution = ShadowResolution.Medium;
            QualitySettings.shadowDistance = 70f;
            QualitySettings.shadowCascades = 1;
            QualitySettings.antiAliasing = 2;
            QualitySettings.anisotropicFiltering = AnisotropicFiltering.Enable;

            CrearCieloYLuz();

            var mundo = new GameObject("Mundo").AddComponent<MundoMatanzas>();
            var jugador = Jugador.Crear(APARICION);
            mundo.Seguir(jugador.transform);

            gameObject.AddComponent<ControlTactil>();
            var medidor = gameObject.AddComponent<Medidor>();
            medidor.jugador = jugador;
        }

        static void CrearCieloYLuz()
        {
            // Sol de la tarde en Matanzas: cálido y alto, sombras nítidas.
            var sol = new GameObject("Sol").AddComponent<Light>();
            sol.type = LightType.Directional;
            sol.color = new Color(1f, 0.95f, 0.86f);
            sol.intensity = 1.25f;
            sol.shadows = LightShadows.Soft;
            sol.shadowStrength = 0.75f;
            sol.transform.rotation = Quaternion.Euler(48f, -35f, 0f);
            RenderSettings.sun = sol;

            // Luz ambiente en tres tonos: cielo, horizonte y suelo.
            RenderSettings.ambientMode = AmbientMode.Trilight;
            RenderSettings.ambientSkyColor = new Color(0.55f, 0.66f, 0.8f);
            RenderSettings.ambientEquatorColor = new Color(0.62f, 0.62f, 0.58f);
            RenderSettings.ambientGroundColor = new Color(0.36f, 0.33f, 0.29f);

            // Bruma del mar hacia lo lejos (mismo color que el cielo de la cámara).
            RenderSettings.fog = true;
            RenderSettings.fogMode = FogMode.Linear;
            RenderSettings.fogColor = new Color(0.62f, 0.78f, 0.92f);
            RenderSettings.fogStartDistance = 220f;
            RenderSettings.fogEndDistance = 900f;
        }
    }
}
