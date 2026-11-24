# ARTÍFICE · paquete completo para GitHub y APK
Un juego de Emmanuel H. Castillo.

## Qué hay en la carpeta
| Carpeta / archivo | Para qué sirve |
|---|---|
| `www/index.html` | El juego completo, listo para jugar (un solo archivo). |
| `fuente/` | El código por módulos, para seguir mejorándolo. |
| `iconos/` | `icono-1024.png` (icono), `icono-tienda-512.png` (Google Play), `icono-adaptivo-*.png` (Android moderno), `pantalla-carga.png`, `grafico-destacado-1024x500.png` (Google Play), `generar_icono.py` (código que dibuja el icono). |
| `android-res/` | Iconos ya recortados en todos los tamaños de Android. |
| `android-patch/` | Pantalla horizontal, modo inmersivo, pantalla siempre encendida, y aplica el icono. |
| `.github/workflows/android.yml` | La receta con la que GitHub compila el APK. |
| `package.json`, `capacitor.config.json` | Configuración de Capacitor (lo que convierte la web en app). |

## Paso a paso: subir a GitHub y obtener el APK
1. Entra a **github.com** e inicia sesión (o crea la cuenta gratis).
2. Arriba a la derecha toca **+ → New repository**. Nombre: `artifice`. Elige **Private**. **Create repository**.
3. Descomprime este paquete en tu computadora o celular.
4. En el repositorio nuevo toca **uploading an existing file** y arrastra **todo el contenido** de la carpeta
   (incluida la carpeta oculta `.github`). 
   - En celular las carpetas ocultas a veces no se ven: usa el navegador en modo "sitio de escritorio", o crea a mano
     el archivo `.github/workflows/android.yml` (botón *Add file → Create new file*, escribe esa ruta completa y pega el contenido).
5. Abajo toca **Commit changes**. GitHub empieza a compilar solo.
6. Ve a la pestaña **Actions** → **Construir APK**. Espera de 6 a 12 minutos hasta ver el check verde ✅.
7. Abre esa ejecución. Abajo, en **Artifacts**, descarga **ARTIFICE-apk** (es un .zip con el .apk).
8. Pasa el .apk al teléfono, ábrelo y permite *Instalar apps de origen desconocido* cuando Android lo pida.
9. Si sale una ❌ roja: abre la ejecución, copia el texto del error y mándaselo a Claude.

## Cómo actualizar el juego
Cuando Claude te entregue una versión nueva, entra al repositorio → `www/index.html` → lápiz (editar) → **borra todo y pega el nuevo**, o usa *Add file → Upload files* y reemplaza `www/index.html`. Haz commit y se compila solo.
También reemplaza la carpeta `fuente/` si quieres guardar el código por módulos.

## Subir a Google Play (cuando quieras publicar)
- Cuenta de desarrollador: pago único de 25 USD.
- Google Play pide un archivo **AAB** firmado, no el APK de prueba. Cuando llegue ese momento, pídele a Claude el flujo de firma (se crea una llave `.jks` y se guarda en los *Secrets* del repositorio). **Guarda esa llave en dos sitios: si la pierdes no podrás actualizar la app.**
- Archivos de la ficha de tienda que ya tienes: icono 512 (`icono-tienda-512.png`), gráfico destacado 1024×500 (`grafico-destacado-1024x500.png`). Faltan capturas de pantalla horizontales (haz 4 a 8 jugando), la descripción y la política de privacidad.

## Cambiar el icono
Los PNG de `iconos/` son los originales. Si quieres otro diseño, reemplaza `icono-1024.png`, `icono-adaptivo-primer-plano.png` (fondo transparente, dibujo dentro del 60 % central) y `icono-adaptivo-fondo.png`, y vuelve a generar `android-res/` (pídeselo a Claude).

## Si quieres recompilar el HTML desde `fuente/`
Necesitas Python 3 y `esbuild` (`npm i -g esbuild`). Desde la carpeta del paquete: `python3 fuente/build.py`.
(El `build.py` está en `fuente/` y genera `ARTIFICE.html`; copia ese archivo a `www/index.html`.)
