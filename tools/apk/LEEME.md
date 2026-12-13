# APK sin GitHub Actions (cuando Actions no corre)

El 13-dic-2026 Actions no arrancaba por un problema de facturación de la cuenta. Como solo cambia el juego web
(`www/`), se puede armar el APK reutilizando un APK anterior de Capacitor y cambiando sus `assets/public/`.
Sirve mientras no cambien `android-patch/`, `android-res/`, `capacitor.config.json` ni las dependencias.

1. `python3 fuente/build.py` (con esbuild en el PATH para minificar).
2. `python3 -I tools/apk/reempaquetar.py viejo.apk www sin-firmar.apk` (alinea a 4 bytes las entradas sin comprimir).
3. Firmar con apksig 2.3.0 de Maven Central (v2):
   `javac -cp apksig-2.3.0.jar tools/apk/Firmar.java` y
   `java --add-exports java.base/sun.security.x509=ALL-UNNAMED --add-exports java.base/sun.security.pkcs=ALL-UNNAMED --add-exports java.base/sun.security.util=ALL-UNNAMED -cp apksig-2.3.0.jar:tools/apk Firmar LLAVE.p12 CLAVE ALIAS sin-firmar.apk ARTIFICE.apk`

La llave de firma NO está en el repositorio. Usa siempre la misma para que cada APK se instale encima del anterior.
Base usada el 13-dic: release `apk-prueba` (compilado el 7-dic desde la rama ccr-9cd27183-3xs8m0).
