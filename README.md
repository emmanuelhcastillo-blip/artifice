# ARTÍFICE
Juego de acción en primera persona para Android, de Emmanuel H. Castillo. Crea cosas con texto o voz y úsalas en pleno juego.

- `www/index.html` → el juego completo (un solo archivo, funciona sin internet).
- `fuente/` → código por módulos. Para volver a unirlo: `python3 fuente/build.py` (necesita `esbuild`; ver LEEME).
- `iconos/` → icono, icono adaptivo, pantalla de carga y gráfico de Google Play.
- `android-res/` y `android-patch/` → icono y ajustes nativos que se aplican al compilar.
- `.github/workflows/android.yml` → GitHub compila el APK automáticamente.
