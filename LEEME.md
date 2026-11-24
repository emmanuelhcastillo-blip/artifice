# ARTÍFICE · guía para Emmanuel (todo desde el teléfono)

## Qué hay en el repositorio
| Carpeta / archivo | Para qué sirve |
|---|---|
| `www/index.html` | El juego completo (un solo archivo). Es lo que va dentro del APK. |
| `fuente/` | El código por módulos. `python3 fuente/build.py` vuelve a armar `www/index.html`. |
| `servidor/` | Servidor para jugar EN LÍNEA (Wi-Fi o internet). Guía: `docs/online.md`. |
| `tools/blender/` | Fábrica de modelos 3D con Blender (sin ventana). Guía: `docs/fase3-blender.md`. |
| `tools/qa/` | Pruebas automáticas con capturas. |
| `arte/modelos/` | Modelos 3D generados (GLB). |
| `iconos/`, `android-res/`, `android-patch/` | Icono, pantalla de carga y ajustes de Android (horizontal, pantalla completa, pantalla encendida, botón ATRÁS). |
| `AUDITORIA.md`, `docs/` | Estado real, fallos conocidos e informes por fase. |
| `CREDITOS.md` | Licencias de todo lo que usa el juego. |

## Obtener el APK (sin computadora)
1. Abre **github.com** en el navegador del teléfono (mejor en modo *sitio de escritorio*) y entra al repositorio `artifice`.
2. Arriba elige la rama **html-artifice** (botón con el nombre de la rama).
3. Toca la pestaña **Actions** → **Construir APK**.
   - Se compila solo cada vez que cambias algo en esta rama.
   - Para compilar a mano: **Run workflow** → rama `html-artifice` → **Run workflow**.
4. Espera el check verde ✅ (unos 8–15 minutos; hay dos pasos: `apk` y `prueba-emulador`).
5. Entra a la ejecución → abajo, en **Artifacts**:
   - **ARTIFICE-apk**: el .zip con `ARTIFICE-debug.apk`.
   - **prueba-emulador**: capturas del juego abriéndose en un Android de prueba, el log y la memoria usada.
6. Descomprime, abre el `.apk` y permite *Instalar apps de origen desconocido*.
7. Si sale ❌: abre el paso en rojo, copia las últimas líneas y mándaselas a Claude.

## Cambiar el juego desde el teléfono
- Para cambios pequeños: abre el archivo en `fuente/`, toca el lápiz ✏️, edita y **Commit changes**. Después alguien (o Claude) debe correr `python3 fuente/build.py` para regenerar `www/index.html`.
- Si Claude te da un `www/index.html` nuevo: entra a `www/` → **Add file → Upload files** → súbelo (reemplaza el viejo) → **Commit changes**. El APK se recompila solo.

## Jugar EN LÍNEA
- Menú principal → **EN LÍNEA**. Para jugar en casa, alguien abre el servidor en una PC (`cd servidor`, `npm install`, `npm start`) o en un teléfono con Termux (`bash servidor/termux.sh`) y los demás escriben la IP que aparece.
- Para jugar por internet hay que subir el servidor a Fly.io, Render o Railway: pasos y costos en `docs/online.md`.

## Google Play (cuando quieras publicar)
- Cuenta de desarrollador: pago único de 25 USD.
- Google Play pide un **AAB firmado**; el APK de Actions es de prueba (clave de depuración). Pide a Claude el flujo de firma: se crea una llave `.jks` y se guarda en *Settings → Secrets* del repositorio. **Guarda la llave en dos sitios: si la pierdes no podrás actualizar la app.**
- Ya tienes icono 512 (`iconos/icono-tienda-512.png`) y gráfico destacado 1024×500. Faltan capturas horizontales (4 a 8), descripción y política de privacidad.

## Modelos 3D (para quien tenga PC)
```
pip install bpy
bash tools/blender/fabricar.sh --previa
```
Genera los modelos, los comprime, los mete en el juego y deja renders en `docs/capturas/blender/`.
