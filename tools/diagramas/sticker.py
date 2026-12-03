#!/usr/bin/env python3
"""El sticker de MiniMapper: el diagrama de los nueve pasos, reducido a lo que se lee de lejos.

Misma forma que pasos.py (los nueve vértices en sus ángulos y radios, que lee de su PASOS), sin texto:
- la forma libre es la silueta: nueve paneles que llegan hasta su orilla, separados por una ranura,
  con tres rayas gruesas cada uno y un punto blanco en cada vértice, al inicio de su orilla;
  la orilla 9 → 1 es punteada (el regreso, otro día);
- al centro, el quad en rejilla de calibración, dentro de un anillo;
- el troquel es la forma con margen y esquinas redondas.

    python3 tools/diagramas/sticker.py [--salida DIR]

Escribe en DIR (por omisión, sticker/ donde se corre): sticker.svg (7.5 cm de alto, con la línea cian del corte y sangrado) y
sticker.png para revisar; web.png (sin corte, fondo transparente), cuadrada.png (1200×1200 sobre
negro), og.png (1200×630) y chico.png (el sticker a 32, 64 y 128 px, para ver si se lee).
Necesita inkscape y PIL.
"""
import argparse
import ast
import math
import subprocess
import tempfile
from pathlib import Path

from PIL import Image

AQUI = Path(__file__).resolve().parent
ALTO_MM = 75

NEGRO = '#000000'
BLANCO = '#ffffff'
GRIS = '#4a4a4a'      # los paneles
GRIS2 = '#9a9a9a'     # sus rayas y su contorno
TENUE = '#1c1c1c'     # el tablero del quad

C = (0.0, 0.0)


def pasos():
    """Ángulo y radio de cada paso, leídos de PASOS en pasos.py: la forma se edita allá."""
    arbol = ast.parse((AQUI / 'pasos.py').read_text(encoding='utf-8'))
    for nodo in arbol.body:
        if isinstance(nodo, ast.Assign) and getattr(nodo.targets[0], 'id', '') == 'PASOS':
            return [(a, r) for a, r, *_ in ast.literal_eval(nodo.value)]
    raise SystemExit('no encuentro PASOS en pasos.py')


PASOS = pasos()
REGRESO = 8           # la orilla 9 → 1
MARGEN = 80           # de los vértices al troquel
SANGRADO = 16
CUBO = 175            # radio del anillo
L = 108               # medio lado del quad: la diagonal cabe en el anillo
RANURA = 9            # medio ancho de la separación entre paneles
PUNTO = 10            # radio de los vértices
RAYAS = 3             # rayas por panel: pocas y gruesas, para que se lean chicas

V = [(r * math.cos(math.radians(a)), r * math.sin(math.radians(a))) for a, r in PASOS]
partes = []


def f(p):
    return f'{p[0]:.1f} {p[1]:.1f}'


def ruta(pts, cerrada=False):
    return 'M ' + ' L '.join(f(p) for p in pts) + (' Z' if cerrada else '')


def linea(pts, color=BLANCO, grosor=4, dash='', cap='round'):
    dash = f' stroke-dasharray="{dash}"' if dash else ''
    partes.append(f'<path d="{ruta(pts)}" fill="none" stroke="{color}" stroke-width="{grosor}" '
                  f'stroke-linecap="{cap}" stroke-linejoin="round"{dash}/>')


def mezcla(p, q, t):
    return p[0] + (q[0] - p[0]) * t, p[1] + (q[1] - p[1]) * t


def hacia(p, q, d):
    """p movido d unidades hacia q."""
    n = math.dist(p, q)
    return mezcla(p, q, d / n)


def envolvente(pts):
    pts = sorted(pts)
    cruz = lambda o, a, b: (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
    lo, hi = [], []
    for p in pts:
        while len(lo) >= 2 and cruz(lo[-2], lo[-1], p) <= 0:
            lo.pop()
        lo.append(p)
    for p in reversed(pts):
        while len(hi) >= 2 and cruz(hi[-2], hi[-1], p) <= 0:
            hi.pop()
        hi.append(p)
    return lo[:-1] + hi[:-1]


def troquel(margen):
    """La envolvente de la forma, engordada `margen`, con las esquinas en arco."""
    E = envolvente(V)
    n = len(E)
    d = ''
    for k in range(n):
        a, b = E[k], E[(k + 1) % n]
        ex, ey = b[0] - a[0], b[1] - a[1]
        m = math.hypot(ex, ey)
        nx, ny = ey / m * margen, -ex / m * margen       # normal hacia afuera (orden antihorario en pantalla)
        p1, p2 = (a[0] + nx, a[1] + ny), (b[0] + nx, b[1] + ny)
        if not d:
            d = f'M {f(p1)}'
        else:
            d += f' A {margen} {margen} 0 0 1 {f(p1)}'
        d += f' L {f(p2)}'
    # cierra con el arco de la primera esquina
    a, b = E[0], E[1]
    m = math.dist(a, b)
    p1 = (a[0] + (b[1] - a[1]) / m * margen, a[1] - (b[0] - a[0]) / m * margen)
    return d + f' A {margen} {margen} 0 0 1 {f(p1)} Z'


# --- los paneles: cada orilla de la forma es la de afuera de un panel ------------------------
# como en pasos.py, cada panel se corre hacia afuera y gira un poco: la forma se disloca.
# Aquí el corrimiento es corto (la ranura apretada se lee de lejos), así que el giro es menor que
# los 6° de pasos.py: con 2.1° cada orilla apunta, como allá, al primer vértice del panel siguiente.
DESP, GIRO = 28, 2.1
rayas_id = 0


def girar(p, centro, grados):
    a = math.radians(grados)
    x, y = p[0] - centro[0], p[1] - centro[1]
    return centro[0] + x * math.cos(a) - y * math.sin(a), centro[1] + x * math.sin(a) + y * math.cos(a)


for i in range(len(V)):
    a, b = V[i], V[(i + 1) % len(V)]
    ia, ib = mezcla(C, a, CUBO / math.dist(C, a) + 0.12), mezcla(C, b, CUBO / math.dist(C, b) + 0.12)
    mo = mezcla(a, b, 0.5)
    dx, dy = mo[0] / math.hypot(*mo) * DESP, mo[1] / math.hypot(*mo) * DESP
    panel = [(p[0] + dx, p[1] + dy) for p in (ia, a, b, ib)]
    cen = (sum(p[0] for p in panel) / 4, sum(p[1] for p in panel) / 4)
    ia2, a2, b2, ib2 = panel = [girar(p, cen, GIRO) for p in panel]
    # rayas gruesas (RAYAS) paralelas a la orilla, repartidas en el fondo del panel y recortadas a él.
    # Antes eran rayas finas cada 15: a 128 px hacían moiré y a 64 desaparecían.
    partes.append(f'<clipPath id="p{i}"><path d="{ruta(panel, True)}"/></clipPath>')
    ang = math.atan2(b2[1] - a2[1], b2[0] - a2[0])
    ux, uy = math.cos(ang), math.sin(ang)
    nx, ny = -uy, ux
    orilla = mezcla(a2, b2, 0.5)
    fondo = ((ia2[0] + ib2[0]) / 2 - orilla[0]) * nx + ((ia2[1] + ib2[1]) / 2 - orilla[1]) * ny
    rayas = []
    for k in range(1, RAYAS + 1):
        c0 = (orilla[0] + nx * fondo * k / (RAYAS + 1), orilla[1] + ny * fondo * k / (RAYAS + 1))
        rayas.append(f'M {f((c0[0] - ux * 400, c0[1] - uy * 400))} L {f((c0[0] + ux * 400, c0[1] + uy * 400))}')
    partes.append(f'<path d="{" ".join(rayas)}" stroke="{GRIS2}" stroke-width="8" clip-path="url(#p{i})"/>')
    linea([a2, ia2, ib2, b2], GRIS2, 4)
    # brazo del anillo al panel
    mi = mezcla(ia2, ib2, 0.5)
    raiz = mezcla(C, mi, CUBO / math.dist(C, mi))
    for sg in (1, -1):
        e = (nx * 6 * sg, ny * 6 * sg)
        linea([(raiz[0] + e[0], raiz[1] + e[1]), (mi[0] + e[0], mi[1] + e[1])], GRIS2, 3, cap='butt')
    # la orilla: el recorrido
    if i == REGRESO:
        linea([a2, b2], BLANCO, 9, '0.1 22')
    else:
        linea([a2, b2], BLANCO, 9)
    # un punto por vértice, al inicio de cada orilla: la orilla anterior termina apuntándole
    partes.append(f'<circle cx="{a2[0]:.1f}" cy="{a2[1]:.1f}" r="{PUNTO}" fill="{BLANCO}"/>')

partes.append(f'<circle cx="0" cy="0" r="{CUBO}" fill="{NEGRO}" stroke="{BLANCO}" stroke-width="6"/>')

# --- el quad en rejilla: lo que tiene todo quad nuevo en MiniMapper -------------------------
q0, q1 = -L, L
for a in range(4):                      # tablero tenue cada cuarto
    for b in range(4):
        if (a + b) % 2:
            s = 2 * L / 4
            partes.append(f'<rect x="{q0 + a * s:.1f}" y="{q0 + b * s:.1f}" width="{s:.1f}" '
                          f'height="{s:.1f}" fill="{TENUE}"/>')
for k in (1, 2, 3):
    p = q0 + k * 2 * L / 4
    linea([(p, q0), (p, q1)], BLANCO, 3, cap='butt')
    linea([(q0, p), (q1, p)], BLANCO, 3, cap='butt')
partes.append(f'<circle cx="0" cy="0" r="{L * 0.75:.1f}" fill="none" stroke="{BLANCO}" stroke-width="5"/>')
partes.append(f'<rect x="{q0}" y="{q0}" width="{2 * L}" height="{2 * L}" fill="none" '
              f'stroke="{BLANCO}" stroke-width="8"/>')
m = L * 0.42                            # marca de orientación: rompe la simetría
linea([(q0 + 18, q0 + 18 + m), (q0 + 18, q0 + 18), (q0 + 18 + m, q0 + 18)], BLANCO, 9)
for x, y in ((q0, q0), (q1, q0), (q0, q1), (q1, q1)):   # las esquinas
    partes.append(f'<circle cx="{x}" cy="{y}" r="11" fill="{BLANCO}"/>')



def lienzo(imprenta=True):
    corte = troquel(MARGEN)
    xs = [v[0] for v in V]
    ys = [v[1] for v in V]
    pad = MARGEN + SANGRADO + 4
    x0, y0, x1, y1 = min(xs) - pad, min(ys) - pad, max(xs) + pad, max(ys) + pad
    w, h = x1 - x0, y1 - y0
    mm = ALTO_MM / (h - 2 * SANGRADO)
    fondo = (f'<path d="{corte}" fill="{NEGRO}" stroke="{NEGRO}" stroke-width="{2 * SANGRADO}" '
             f'stroke-linejoin="round"/>' if imprenta else f'<path d="{corte}" fill="{NEGRO}"/>')
    linea_corte = (f'<path d="{corte}" fill="none" stroke="#00FFFF" stroke-width="1.6" '
                   f'stroke-dasharray="8 6"/>' if imprenta else '')
    return (f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="{x0:.1f} {y0:.1f} {w:.1f} {h:.1f}" '
            f'width="{w * mm:.1f}mm" height="{h * mm:.1f}mm">\n{fondo}\n'
            + '\n'.join(partes) + f'\n{linea_corte}\n</svg>\n')


def png(svg, destino, ancho, fondo=None):
    args = ['inkscape', str(svg), '-o', str(destino), '-w', str(ancho)]
    if fondo:
        args += ['-b', fondo]
    subprocess.run(args, check=True, capture_output=True)


if __name__ == '__main__':
    opciones = argparse.ArgumentParser(description='El sticker de MiniMapper.')
    opciones.add_argument('--salida', type=Path, default=Path('sticker'))
    SALIDA = opciones.parse_args().salida
    SALIDA.mkdir(parents=True, exist_ok=True)
    svg = SALIDA / 'sticker.svg'
    svg.write_text(lienzo())
    png(svg, SALIDA / 'sticker.png', 900, '#3a3a3a')

    with tempfile.TemporaryDirectory() as t:
        w = Path(t, 'w.svg')
        w.write_text(lienzo(imprenta=False))
        png(w, SALIDA / 'web.png', 1000)
        png(w, Path(t, 'grande.png'), 1400)
        grande = Image.open(Path(t, 'grande.png'))
        grande = grande.crop(grande.getbbox())
        grande.load()
    web = Image.open(SALIDA / 'web.png')
    web = web.crop(web.getbbox())
    web.save(SALIDA / 'web.png', optimize=True)

    cuadrada = Image.new('RGB', (1200, 1200), NEGRO)
    s = grande.copy()
    s.thumbnail((1056, 1056), Image.LANCZOS)
    cuadrada.paste(s, ((1200 - s.width) // 2, (1200 - s.height) // 2), s)
    cuadrada.save(SALIDA / 'cuadrada.png', optimize=True)

    og = Image.new('RGB', (1200, 630), NEGRO)
    s = grande.copy()
    s.thumbnail((10000, 560), Image.LANCZOS)
    og.paste(s, ((1200 - s.width) // 2, (630 - s.height) // 2), s)
    og.save(SALIDA / 'og.png', optimize=True)

    # ¿se lee chico? 32, 64 y 128 px sobre gris, y cada uno ampliado sin suavizar para mirarlo
    tira = Image.new('RGB', (3 * 256 + 40, 276), '#3a3a3a')
    for k, lado in enumerate((32, 64, 128)):
        s = grande.copy()
        s.thumbnail((lado, lado), Image.LANCZOS)
        fondo = Image.new('RGBA', s.size, '#3a3a3a')
        fondo.alpha_composite(s)
        fondo = fondo.convert('RGB').resize((256 * s.width // max(s.size), 256 * s.height // max(s.size)),
                                            Image.NEAREST)
        tira.paste(fondo, (10 + k * 266, 10))
    tira.save(SALIDA / 'chico.png')
    for nombre in ('sticker.svg', 'sticker.png', 'web.png', 'cuadrada.png', 'og.png', 'chico.png'):
        print(SALIDA / nombre)
