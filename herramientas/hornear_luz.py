"""Hornea la luz del suelo alrededor del Parque de la Libertad.

Entrada: los mapas de alturas que saca el propio juego (HORNEAR=carpeta, ver principal.gd):
arriba.png (lo más alto de cada punto), abajo.png (lo más bajo, visto desde abajo) y suelo.f32.
Salida: juego/recursos/mundo/sombras_parque.png en color:
  R = sombra del sol (edificios, copas de los árboles con sus claros, palmas)
  G = oclusión ambiental (pie de las paredes, esquinas, bajo copas y portales)
Uso: python3 hornear_luz.py /tmp/horno ../juego/recursos/mundo
"""
import json, math, sys
import numpy as np
from PIL import Image
from scipy import ndimage

ent, sal = sys.argv[1], sys.argv[2]
cfg = json.load(open(f"{sal}/sombras_parque.json"))
PX = 0.25                                  # metros por píxel
T = np.asarray(Image.open(f"{ent}/arriba.png").convert("L"), dtype=np.float32) / 255.0 * 32.0
B = np.flipud(np.asarray(Image.open(f"{ent}/abajo.png").convert("L"), dtype=np.float32)) / 255.0 * 32.0
T[T < 0.5] = 0.0
B[B < 0.5] = 0.0
alto, ancho = T.shape
# lo hueco por dentro (edificios: desde abajo se ve el techo) es macizo desde el suelo;
# un claro en una copa (desde abajo no se ve nada) es una capa fina de hojas
hay = T > 0
macizo = hay & (B > 0) & (T - B < 0.6)
sin_fondo = hay & (B == 0)
B = np.where(macizo, 0.0, B)
B = np.where(sin_fondo, np.maximum(T - 1.0, 0.0), B)

# --- sombra del sol ---
sol = np.array(cfg.get("sol_dir", [-0.452, 0.6157, 0.6455]))
hor = math.hypot(sol[0], sol[2])
ux, uz = sol[0] / hor, sol[2] / hor        # hacia el sol, en el suelo
pend = sol[1] / hor                        # subida del rayo por metro
sombra = np.zeros_like(T, dtype=bool)
maxd = 32.0 / pend
for s in range(1, int(maxd / PX) + 1):
    d = s * PX
    dx = int(round(ux * d / PX))
    dz = int(round(uz * d / PX))
    h = d * pend
    # valor en p + (dx, dz): desplazar la imagen en sentido contrario
    Ts = np.zeros_like(T); Bs = np.zeros_like(B)
    ys = slice(max(0, -dz), alto - max(0, dz)); yd = slice(max(0, dz), alto - max(0, -dz))
    xs = slice(max(0, -dx), ancho - max(0, dx)); xd = slice(max(0, dx), ancho - max(0, -dx))
    Ts[ys, xs] = T[yd, xd]
    Bs[ys, xs] = B[yd, xd]
    sombra |= (Ts > 0) & (Bs <= h) & (Ts >= h)
sombra = sombra.astype(np.float32)
# penumbra: el borde de la sombra se ablanda
sombra = ndimage.gaussian_filter(sombra, 1.2)

# --- oclusión ambiental ---
ao = np.zeros_like(T)
dirs = [(math.cos(a), math.sin(a)) for a in np.linspace(0, 2 * math.pi, 12, endpoint=False)]
radios = [0.25, 0.5, 1.0, 1.5, 2.5, 4.0, 6.0]
for cx, cz in dirs:
    peor = np.zeros_like(T)
    for r in radios:
        dx = int(round(cx * r / PX)); dz = int(round(cz * r / PX))
        Hs = np.zeros_like(T)
        ys = slice(max(0, -dz), alto - max(0, dz)); yd = slice(max(0, dz), alto - max(0, -dz))
        xs = slice(max(0, -dx), ancho - max(0, dx)); xd = slice(max(0, dx), ancho - max(0, -dx))
        Hs[ys, xs] = np.where(B[yd, xd] < 0.8, T[yd, xd], 0.0)   # solo lo que toca el suelo cierra el cielo cerca
        ang = np.sin(np.arctan2(Hs, r)) * math.exp(-r / 3.0)
        peor = np.maximum(peor, ang)
    ao += peor
ao /= len(dirs)
# bajo una copa o un portal: techo encima
techo = (B > 0) & ~macizo
ao = np.where(techo, np.minimum(np.maximum(ao, 0.45 * np.exp(-B / 9.0)), 0.5), ao)
ao = ndimage.gaussian_filter(ao, 1.0)
ao = np.clip(ao * 1.15, 0.0, 1.0)

img = np.zeros((alto, ancho, 3), dtype=np.uint8)
img[..., 0] = np.clip(sombra * 255, 0, 255)
img[..., 1] = np.clip(ao * 255, 0, 255)
Image.fromarray(img, "RGB").save(f"{sal}/sombras_parque.png")
print("hecho", ancho, alto, "sombra", round(float(sombra.mean()), 3), "ao", round(float(ao.mean()), 3))
