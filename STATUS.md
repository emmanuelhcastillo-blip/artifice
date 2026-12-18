# Estado técnico · 18 de diciembre de 2026

T02-06 verificada en [Artífice #18](https://github.com/emmanuelhcastillo-blip/artifice/pull/18), commit `d4d37b80809582d74acf3beba76fabb8955f1e29`. La base carecía de validador y dejó 100 de 100 colocaciones directas sin soporte. El parche aceptó 100 puntos válidos, rechazó 300 puntos inseguros y completó 300 recuperaciones por fallback en dos matrices idénticas. [Evidencia](docs/evidence/T02-06.md).

El check externo [Workers Builds: artifice](https://github.com/emmanuelhcastillo-blip/artifice/runs/155131179300) falló tras 24 segundos para T02-06, sin despliegue ni anotaciones. GitHub Actions registró cero runs porque el workflow nativo filtra ramas de integración. No se reintentó ni se acreditó el check de Cloudflare.

T02-05 verificada en [Artífice #17](https://github.com/emmanuelhcastillo-blip/artifice/pull/17), commit `27faa28d7bd4d7d66a10889ec55e67d608f6b015`. La cápsula vigente completó dos matrices idénticas de caída, salto, impulso externo y sustitución del nodo de escena: 400 de 400 aterrizajes, 100 señales de daño esperadas y velocidad residual máxima 0 m/s. No cambió código de producción. [Evidencia](docs/evidence/T02-05.md).

El check externo [Workers Builds: artifice](https://github.com/emmanuelhcastillo-blip/artifice/runs/151076433641) falló de inmediato para T02-05, sin despliegue ni anotaciones. GitHub Actions registró cero runs para el SHA porque el workflow de regresión filtra ramas de integración. No se reintentó ni se acreditó el check de Cloudflare.

T02-04 verificada en [Artífice #16](https://github.com/emmanuelhcastillo-blip/artifice/pull/16), commit `88d3a4cc51b3b987f4df673472d5463e2952c9bb`. La línea base no superó el escalón transitable de 0,18 m en ninguna de 100 repeticiones. El parche limitó la subida a 0,28 m y aprobó dos matrices consecutivas: 400 de 400 resultados esperados y 400 de 400 recuperaciones, conservando bloqueados el escalón de 0,50 m y la rampa de 55°. [Evidencia](docs/evidence/T02-04.md).

El check externo [Workers Builds: artifice](https://github.com/emmanuelhcastillo-blip/artifice/runs/150632928758) terminó en fallo inmediato para el SHA de T02-04, sin despliegue ni anotaciones. GitHub Actions no inició runs para el commit porque el workflow de regresión filtra ramas de integración. El fallo de Cloudflare no se contó como prueba del motor ni se reintentó.

T02-03 verificada en [Artífice #15](https://github.com/emmanuelhcastillo-blip/artifice/pull/15), commit `c23dffd1f8a59231d1b4f17663f95d0cea4653a4`. La matriz reprodujo 100 de 100 penetraciones a 80 m/s con física discreta a 60 Hz sobre un suelo de 0,05 m. A 240 Hz y con CCD a 60 Hz hubo 0 de 100 penetraciones en todas las velocidades. Las matrices repetidas coincidieron. [Evidencia](docs/evidence/T02-03.md).

T02-02 verificada en [Artífice #14](https://github.com/emmanuelhcastillo-blip/artifice/pull/14), commit `7efd311632c867b48bfd0719b25fd15bc9ed7111`. La cápsula vigente completó 600 de 600 cruces sobre juntas y una esquina de cuatro sectores. No hubo caída ni bloqueo. La prueba se ejecutó en Godot 4.7.2 headless y quedó añadida a la regresión futura del port. [Evidencia](docs/evidence/T02-02.md).

T02-01 quedó bloqueada. Ninguna de las 24 ramas ni los PR abiertos de Artífice contiene Titan, agarre o objetos con masas elegibles. No se acreditó trabajo simulado.

T01-09 verificada en [Artífice #13](https://github.com/emmanuelhcastillo-blip/artifice/pull/13), commit `0275944734cce9b05d442cdaf01857554b980efd`. Palimpsesto distingue memoria narrativa ausente, presentación no disponible, presentación rechazada y presentación aplicada sin cambiar la API booleana anterior ni el formato de partida. El recorrido completo conservó replay, posición, misión y ambos finales. [Evidencia](docs/evidence/T01-09.md).

T00-09 quedó auditada parcialmente. Los jobs reales duraron 16 s y 30 s. La validación headless pasó en 22 s y falló después al subir registros. Los dos runs tienen cero artefactos. La API enumeró 35 artefactos antiguos, pero no dio acceso a minutos facturables ni gasto. No se repitió CI ni se cambió el workflow mientras la cuota permanece bloqueada.

T01-08 verificada en las ramas de trabajo. Mythos valida los parámetros opcionales del gesto y Prism los usa para elegir una variante suave, ajustar la duración o reproducir una alternativa autorizada por la escena. [Artífice #12](https://github.com/emmanuelhcastillo-blip/artifice/pull/12) · [Prism #13](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/pull/13) · [Mythos #8](https://github.com/emmanuelhcastillo-blip/mythos-narrative-engine/pull/8)

Palimpsesto completó el recorrido con recuperación de partidas y ambos finales. Veda ejecutó su gesto alternativo de 1,2 s, Taro quedó sin gesto y se verificaron el replay, la posición y el progreso de la misión. Node aprobó 11 pruebas y el validador de procedencia de Artífice pasó.

Prism pasó la validación local con Godot 4.7.2 y la validación de código en CI con 4.5.1. El [workflow de código](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/actions/runs/47218619150/job/144654609847) está fallido en `Preserve logs` por cuota de artefactos. El [workflow nativo](https://github.com/emmanuelhcastillo-blip/forja-prism-engine/actions/runs/47218618551) pasó. No se observaron workflows para los nuevos SHA de Artífice y Mythos en la consulta final.

La prueba Android física requiere dispositivo accesible y `adb`. En este ciclo no hubo APK, emulador ni perfil GPU. TRÍADA XP acumulada +540.



