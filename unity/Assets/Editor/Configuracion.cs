// ARTÍFICE · ajustes del proyecto para Android, aplicados desde código cada vez que Unity abre el proyecto
// (también en la nube de Unity o en GitHub Actions), para no depender de tocar el editor a mano.
using UnityEditor;
using UnityEditor.Build;
using UnityEngine;

namespace Artifice.EditorTools
{
    [InitializeOnLoad]
    public static class Configuracion
    {
        public const string ID_APP = "com.matan2media.artifice.unity";

        static Configuracion()
        {
            Aplicar();
        }

        [MenuItem("ARTÍFICE/Aplicar ajustes de Android")]
        public static void Aplicar()
        {
            if (PlayerSettings.productName != "ARTÍFICE") PlayerSettings.productName = "ARTÍFICE";
            if (PlayerSettings.companyName != "Emmanuel H. Castillo") PlayerSettings.companyName = "Emmanuel H. Castillo";
            if (PlayerSettings.bundleVersion != "0.1.0") PlayerSettings.bundleVersion = "0.1.0";

            var android = NamedBuildTarget.Android;
            if (PlayerSettings.GetApplicationIdentifier(android) != ID_APP)
                PlayerSettings.SetApplicationIdentifier(android, ID_APP);
            if (PlayerSettings.GetScriptingBackend(android) != ScriptingImplementation.IL2CPP)
                PlayerSettings.SetScriptingBackend(android, ScriptingImplementation.IL2CPP);
            if (PlayerSettings.Android.targetArchitectures != AndroidArchitecture.ARM64)
                PlayerSettings.Android.targetArchitectures = AndroidArchitecture.ARM64;

            // Solo horizontal
            if (PlayerSettings.defaultInterfaceOrientation != UIOrientation.AutoRotation)
                PlayerSettings.defaultInterfaceOrientation = UIOrientation.AutoRotation;
            PlayerSettings.allowedAutorotateToLandscapeLeft = true;
            PlayerSettings.allowedAutorotateToLandscapeRight = true;
            PlayerSettings.allowedAutorotateToPortrait = false;
            PlayerSettings.allowedAutorotateToPortraitUpsideDown = false;

            if (PlayerSettings.colorSpace != ColorSpace.Linear) PlayerSettings.colorSpace = ColorSpace.Linear;
        }

        // Compilación por línea de órdenes: -executeMethod Artifice.EditorTools.Configuracion.CompilarAndroid
        public static void CompilarAndroid()
        {
            Aplicar();
            var opciones = new BuildPlayerOptions
            {
                scenes = new[] { "Assets/Escenas/Inicio.unity" },
                locationPathName = "Build/ARTIFICE.apk",
                target = BuildTarget.Android,
                options = BuildOptions.None
            };
            var informe = BuildPipeline.BuildPlayer(opciones);
            Debug.Log("ARTÍFICE · resultado de la compilación: " + informe.summary.result);
            if (Application.isBatchMode)
                EditorApplication.Exit(informe.summary.result == UnityEditor.Build.Reporting.BuildResult.Succeeded ? 0 : 1);
        }
    }
}
