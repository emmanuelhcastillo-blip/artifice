"""Sonidos de ARTÍFICE hechos por código (sin grabaciones ni bancos de terceros).
Escribe WAV mono de 16 bits a 22 050 Hz en juego/recursos/sonidos/.
Uso: python3 sonidos.py <carpeta_salida>"""
import sys, wave
import numpy as np
from scipy import signal

SR = 22050
rng = np.random.default_rng(1879)
OUT = sys.argv[1]

def guardar(nombre, x, pico=0.85):
    x = np.asarray(x, dtype=np.float64)
    x = x / (np.max(np.abs(x)) + 1e-9) * pico
    with wave.open(f"{OUT}/{nombre}.wav", "wb") as w:
        w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR)
        w.writeframes((x * 32767).astype(np.int16).tobytes())

def t_(seg):
    return np.arange(int(seg * SR)) / SR

def filtro(x, f, tipo="low", orden=2):
    b, a = signal.butter(orden, np.array(f) / (SR / 2), btype=tipo)
    return signal.lfilter(b, a, x)

def bucle(x, cruce=0.5):
    """Funde el final con el principio para que el bucle no tenga salto."""
    n = int(cruce * SR)
    r = np.linspace(0, 1, n)
    y = x[:-n].copy()
    y[:n] = y[:n] * r + x[-n:] * (1 - r)
    return y

def env(n, a, d):
    e = np.ones(n)
    na, nd = int(a * SR), int(d * SR)
    e[:na] = np.linspace(0, 1, na)
    e[-nd:] = np.linspace(1, 0, nd)
    return e

# --- ambiente del parque: ciudad lejana, murmullo de gente y pájaros, 30 s en bucle
def ambiente():
    d = 30.5
    n = int(d * SR)
    ruido = rng.standard_normal(n)
    ciudad = filtro(np.cumsum(ruido) * 0.02, 260) * 0.6 + filtro(ruido, [150, 900], "band") * 0.08
    ciudad -= filtro(ciudad, 20)
    murmullo = np.zeros(n)
    for _ in range(90):   # voces lejanas: ráfagas de ruido con formantes de habla
        ini = rng.integers(0, n - SR * 2)
        largo = int(rng.uniform(0.3, 1.4) * SR)
        f1 = rng.uniform(450, 800); f2 = rng.uniform(1100, 1900)
        r = rng.standard_normal(largo)
        v = filtro(r, [f1 * 0.8, f1 * 1.2], "band") + 0.6 * filtro(r, [f2 * 0.85, f2 * 1.15], "band")
        silabas = 0.5 + 0.5 * np.sin(2 * np.pi * rng.uniform(3.5, 6) * np.arange(largo) / SR) ** 2
        murmullo[ini:ini + largo] += v * silabas * env(largo, 0.08, 0.2) * rng.uniform(0.15, 0.5)
    pajaros = np.zeros(n)
    for _ in range(55):   # gorriones y bijiritas: trinos cortos que suben y bajan
        ini = rng.integers(0, n - SR)
        notas = rng.integers(2, 6)
        f0 = rng.uniform(3200, 5200)
        pos = ini
        for k in range(notas):
            largo = int(rng.uniform(0.04, 0.09) * SR)
            tt = np.arange(largo) / SR
            barrido = f0 * (1 + rng.uniform(-0.25, 0.25) * tt / tt[-1])
            fase = 2 * np.pi * np.cumsum(barrido) / SR
            pajaros[pos:pos + largo] += np.sin(fase) * np.sin(np.pi * tt / tt[-1]) ** 2 * rng.uniform(0.08, 0.2)
            pos += largo + int(rng.uniform(0.02, 0.07) * SR)
    x = filtro(ciudad * 0.9 + murmullo * 0.7 + pajaros, 45, "high")
    guardar("ambiente_parque", bucle(x), 0.6)

# --- motor de almendrón: V8 viejo en ralentí y marcha lenta, explosiones algo desparejas
def motor(nombre, rpm, cil, aspereza, d=2.0):
    n = int(d * SR)
    f = rpm / 60 * cil / 2
    tt = np.arange(n) / SR
    x = np.zeros(n)
    periodo = SR / f
    k = 0.0
    while k < n:
        i = int(k)
        largo = int(periodo * 0.9)
        e = np.exp(-np.arange(min(largo, n - i)) / (periodo * 0.18))
        golpe = filtro(rng.standard_normal(len(e)), 900) * 0.4 + np.sin(2 * np.pi * f * 1.5 * np.arange(len(e)) / SR)
        x[i:i + len(e)] += golpe * e * rng.uniform(1 - aspereza, 1 + aspereza)
        k += periodo * rng.uniform(1 - aspereza * 0.25, 1 + aspereza * 0.25)
    x = filtro(x, 700) + 0.25 * filtro(rng.standard_normal(n), [80, 300], "band")
    x += 0.3 * np.sin(2 * np.pi * f * 2 * tt) + 0.2 * np.sin(2 * np.pi * f * 3 * tt)
    x = filtro(x, 60, "high")   # el teléfono no da graves: la marcha se oye en los armónicos
    guardar(nombre, bucle(x, 0.25), 0.8)

# --- claxon de dos notas, algo ronco
def claxon():
    tt = t_(0.55)
    x = np.sign(np.sin(2 * np.pi * 415 * tt)) * 0.5 + np.sign(np.sin(2 * np.pi * 520 * tt)) * 0.5
    x = filtro(x, [300, 2500], "band", 2) * env(len(tt), 0.01, 0.05)
    guardar("claxon", x, 0.8)

# --- palomas: arrullo grave
def palomas():
    n = int(6 * SR)
    x = np.zeros(n)
    for ini in (0.2, 1.6, 2.4, 4.1, 4.9):
        for k, (dur, f) in enumerate([(0.25, 330), (0.45, 300), (0.3, 280)]):
            tt = t_(dur)
            v = np.sin(2 * np.pi * f * tt + 3 * np.sin(2 * np.pi * 28 * tt)) * np.sin(np.pi * tt / dur) ** 1.5
            i = int((ini + k * 0.33) * SR)
            x[i:i + len(v)] += v * filtro(np.ones(len(v)) + 0.3 * rng.standard_normal(len(v)), 60)
    x = filtro(x, 1200)
    guardar("palomas", x, 0.7)

# --- bocina del reparto: ritmo de dembow original (bombo, caja y bajo), sonando por una bocina
def dembow():
    bpm = 96
    negra = 60 / bpm
    compases = 4
    n = int(compases * 4 * negra * SR)
    x = np.zeros(n)
    def pegar(v, seg):
        i = int(seg * SR)
        if i < n:
            m = min(len(v), n - i)
            x[i:i + m] += v[:m]
    tb = t_(0.25)
    bombo = np.sin(2 * np.pi * (50 + 90 * np.exp(-tb * 30)) * tb) * np.exp(-tb * 9)
    tc = t_(0.18)
    caja = (filtro(rng.standard_normal(len(tc)), [1500, 6000], "band") * 0.9 + np.sin(2 * np.pi * 190 * tc) * 0.4) * np.exp(-tc * 22)
    th = t_(0.05)
    hat = filtro(rng.standard_normal(len(th)), 7000, "high") * np.exp(-th * 80)
    notas_bajo = [55.0, 55.0, 65.4, 49.0]
    for c in range(compases):
        base = c * 4 * negra
        for b in range(4):
            pegar(bombo, base + b * negra)
            pegar(hat * 0.5, base + b * negra + negra * 0.5)
        for s in (0.75, 1.5, 2.75, 3.5):   # la caja del dembow
            pegar(caja, base + s * negra)
        f = notas_bajo[c]
        tt = t_(4 * negra)
        bajo = np.sin(2 * np.pi * f * tt) * 0.5 * (0.6 + 0.4 * np.sign(np.sin(2 * np.pi * tt / negra)))
        pegar(filtro(bajo, 180), base)
        tl = t_(negra * 0.4)
        for b in (0, 1.5, 3):   # un acorde de teclado corto
            ac = sum(np.sign(np.sin(2 * np.pi * f * m * 4 * tl)) for m in (1, 1.26, 1.5)) * np.exp(-tl * 8) * 0.12
            pegar(ac, base + b * negra)
    x = filtro(x, [70, 5000], "band", 2)        # suena por una bocina, no por un estudio
    x = np.tanh(x * 1.6)
    guardar("bocina_reparto", x, 0.8)

# --- música del cabaret del Biscuit: pop bailable de cuatro tiempos con acordes brillantes
def cabaret():
    bpm = 118
    negra = 60 / bpm
    compases = 8
    n = int(compases * 4 * negra * SR)
    x = np.zeros(n)
    def pegar(v, seg):
        i = int(seg * SR)
        if i < n:
            m = min(len(v), n - i)
            x[i:i + m] += v[:m]
    tb = t_(0.22)
    bombo = np.sin(2 * np.pi * (48 + 110 * np.exp(-tb * 35)) * tb) * np.exp(-tb * 11)
    th = t_(0.08)
    hat = filtro(rng.standard_normal(len(th)), 6000, "high") * np.exp(-th * 45)
    tc = t_(0.2)
    palma = filtro(rng.standard_normal(len(tc)), [900, 3500], "band") * np.exp(-tc * 25)
    acordes = [(220, 277.2, 329.6), (196, 246.9, 293.7), (174.6, 220, 261.6), (196, 246.9, 293.7)]
    for c in range(compases):
        base = c * 4 * negra
        for b in range(4):
            pegar(bombo, base + b * negra)
            pegar(hat * 0.6, base + b * negra + negra / 2)
        for b in (1, 3):
            pegar(palma * 0.7, base + b * negra)
        ac = acordes[c % 4]
        tt = t_(4 * negra)
        pad = sum(signal.sawtooth(2 * np.pi * f * tt) for f in ac) * 0.08
        pad *= 0.6 + 0.4 * (np.sin(2 * np.pi * tt / (negra / 2)) > 0)
        pegar(filtro(pad, 2400), base)
        bajo = signal.square(2 * np.pi * ac[0] / 2 * tt) * 0.2 * (np.sin(2 * np.pi * tt / negra * 2) > -0.2)
        pegar(filtro(bajo, 300), base)
    guardar("cabaret_biscuit", x, 0.8)

# --- fichas de dominó: el choque contra la mesa
def domino():
    n = int(3 * SR)
    x = np.zeros(n)
    for ini in (0.1, 0.9, 1.25, 2.3):
        tt = t_(0.09)
        v = (filtro(rng.standard_normal(len(tt)), [1800, 6500], "band") + 0.5 * np.sin(2 * np.pi * 2300 * tt)) * np.exp(-tt * 60)
        i = int(ini * SR)
        x[i:i + len(v)] += v
    guardar("domino", x, 0.7)

ambiente(); motor("motor_almendron", 700, 8, 0.25); motor("motor_lada", 900, 4, 0.12)
motor("motor_guagua", 600, 6, 0.18); claxon(); palomas(); dembow(); cabaret(); domino()
print("listo")
