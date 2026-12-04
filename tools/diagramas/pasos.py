#!/usr/bin/env python3
"""Dibuja el diagrama de los nueve pasos: cómo se usa MiniMapper, como una forma libre dislocada.

    python3 tools/diagramas/pasos.py              # assets/img/minimapper-pasos.{svg,png}
    python3 tools/diagramas/pasos.py --lang en    # assets/img/minimapper-pasos-en.{svg,png}
    python3 tools/diagramas/pasos.py --lang en --pagina tour   # sólo lo de la página tour/

El SVG se dibuja sin dependencias. inkscape, con la fuente Nimbus Mono PS (de urw-base35), hace
lo publicado: el SVG con el texto convertido en trazos, para que se vea igual en una máquina sin
esa fuente y se pueda ampliar en el navegador, y el PNG, para donde haga falta una imagen fija
(diapositivas, redes). Con --pagina DIR escribe, en vez de eso, lo que usa la página con el centro
vivo (tour/): el fondo sin el centro, el fondo sin texto (para el teléfono; es igual en los dos
idiomas) y los datos, con dónde cae cada paso para el recorrido (fondo-<lang>.svg,
fondo-mudo.svg, datos-<lang>.js). Los fondos también van con el texto en trazos.

Los textos se escriben en español; EN los traduce, y si falta uno el script se detiene.

Una forma libre se dibuja punto por punto, en orden; aquí cada vértice es un paso. La forma no
cierra: después del último se vuelve a empezar con la sesión guardada. Al centro, una superficie
desacomodada con osc(40, 0, 0). Los pasos viven en PASOS: para cambiarlos se edita esa lista.
"""
import argparse
import json
import math
import random
import subprocess
import tempfile
from pathlib import Path
from html import escape

SEMILLA = 12
W = H = 1800
NEGRO = '#000000'
BLANCO = '#ffffff'
GRIS = '#a8a8a8'
OSCURO = '#5a5a5a'
FUENTE = 'Nimbus Mono PS, Courier New, monospace'
C = (900, 900)
HALO = 10   # el borde negro de cada texto: corta los anillos y las líneas que le pasan por encima
ESCALA = 1.125
GIRO = 0       # grados que gira cada esquirla sobre su centro; 0 la deja tangente al círculo

# ángulo (grados, en pantalla), radio, paso, renglones
# regular: 40° entre pasos, también en el hueco 9 → 1, y el mismo radio para todos (4 dic 2026).
# Antes los radios iban de 356 a 384 y las esquirlas giraban 6°: cada orilla quedaba torcida de
# otra manera contra el círculo (de 0° a 11°) y se leía como imprecisión, no como decisión. Con
# radio único y sin giro, cada orilla es tangente y la forma es la misma que la órbita del tour.
PASOS = [
    (270, 370, 'ABRE', ['minimapper.ocelotl.cc', '✦ entra a editar']),
    (310, 370, 'DIBUJA', ['+ Quad: arrastra', '+ Libre: clic por punto']),
    (350, 370, 'CALIBRA', ['con la rejilla: que caiga', 'sobre la superficie']),
    (30, 370, 'ELIGE LA FUENTE', ['imagen · video · Giphy', 'cámara · pantalla · p5']),
    (70, 370, 'CAMBIA LA TEXTURA', ['osc(40) → osc(10) · CTRL+Enter',
                                     'escenas en bucle o al azar']),
    (110, 370, 'PRESENTA', ['abre la salida en el proyector', 'con dos: salida A y salida B',
                           'doble clic: pantalla completa']),
    (150, 370, 'AJUSTA EN EL MURO', ['ya con tu imagen,', 'arrastras en el editor', 'y se mueve en el muro']),
    (190, 370, 'HAZ QUE REACCIONE', ['cámara · mic · señal', 'opcional']),
    (230, 370, 'GUARDA', ['↓ Guardar sesión', 'un archivo .json']),
]
OPCIONAL = {6}            # la orilla 7 → 8 lleva a un paso opcional
TRAMA = ['orilla'] * 9   # rayas paralelas a la orilla de cada esquirla
REGRESO = 8              # la orilla 9 → 1 cierra la forma: es el regreso, otro día

# junto al paso que acompañan: Giphy y Dropbox al 4, hydra.ojack.xyz al 5. Con la forma regular
# (4 dic) Giphy y Dropbox van 30 más a la derecha: la orilla 3 → 4 quedó tangente y les pegaba
ESQUIRLAS = [
    (1432, 978, 'Giphy', 'pega la página: mp4'),
    (1432, 1064, 'Dropbox', 'el enlace de compartir'),
    (1170, 1590, 'hydra.ojack.xyz', 'el mismo código, en el editor de Hydra'),
    (130, 1570, 'GitHub', 'el código, AGPL'),
]

ENLACES = {
    'Giphy': 'https://giphy.com/',
    'Dropbox': 'https://www.dropbox.com/',
    'hydra.ojack.xyz': 'https://hydra.ojack.xyz/',
    'GitHub': 'https://github.com/EmilioOcelotl/minimapper',
}

# cada texto del diagrama en inglés; MISMOS son los que no cambian
EN = {
    'NUEVE PASOS': 'NINE STEPS',
    'cada paso es un punto de la forma': 'each step is a point of the shape',
    'el recorrido': 'the path',
    'opcional': 'optional',
    'el regreso, otro día': 'coming back, another day',
    'dónde estaba el punto': 'where the point was',
    'ABRE': 'OPEN',
    '✦ entra a editar': '✦ enter edit mode',
    'DIBUJA': 'DRAW',
    '+ Quad: arrastra': '+ Quad: drag',
    '+ Libre: clic por punto': '+ Freeform: click each point',
    'CALIBRA': 'CALIBRATE',
    'con la rejilla: que caiga': 'with the grid: make it land',
    'sobre la superficie': 'on the surface',
    'ELIGE LA FUENTE': 'CHOOSE A SOURCE',
    'imagen · video · Giphy': 'image · video · Giphy',
    'cámara · pantalla · p5': 'camera · screen grab · p5',
    'CAMBIA LA TEXTURA': 'CHANGE THE TEXTURE',
    'escenas en bucle o al azar': 'scenes in a loop or at random',
    'PRESENTA': 'OPEN OUTPUT',
    'abre la salida en el proyector': 'on the projector',
    'con dos: salida A y salida B': 'with two: output A and output B',
    'doble clic: pantalla completa': 'double click: full screen',
    'AJUSTA EN EL MURO': 'ADJUST ON THE WALL',
    'ya con tu imagen,': 'now with your image,',
    'arrastras en el editor': 'you drag in the editor',
    'y se mueve en el muro': 'and it moves on the wall',
    'HAZ QUE REACCIONE': 'MAKE IT REACT',
    'cámara · mic · señal': 'camera · mic · signal',
    'GUARDA': 'SAVE',
    '↓ Guardar sesión': '↓ Save session',
    'un archivo .json': 'a .json file',
    'para seguir otro día': 'to go on another day',
    '↑ Cargar sesión': '↑ Load session',
    'y sigues donde ibas': 'and carry on',
    'UNA SUPERFICIE': 'ONE SURFACE',
    'en rejilla, para calibrar': 'on the grid, to calibrate',
    '● esquina   ◇ la curva sin tocarla': '● corner   ◇ handle: bends the edge',
    'pega la página: mp4': 'paste the page: mp4',
    'el enlace de compartir': 'the share link',
    'el mismo código, en el editor de Hydra': 'the same code, in the Hydra editor',
    'el código, AGPL': 'the code, AGPL',
    'Firefox o Chrome · un proyector · nada que instalar.': 'Firefox or Chrome · a projector · nothing to install.',
    'Funciona sin red una vez cargada; los enlaces sí la necesitan.':
        'Works offline once loaded; links still need the network.',
    'diciembre 2026 · AGPL-3.0': 'December 2026 · AGPL-3.0',
}
MISMOS = {'MINIMAPPER', 'minimapper.ocelotl.cc', 'osc(40) → osc(10) · CTRL+Enter',
          'Giphy', 'Dropbox', 'hydra.ojack.xyz', 'GitHub'}

args = argparse.ArgumentParser(description='El diagrama de los nueve pasos.')
args.add_argument('--lang', choices=['es', 'en'], default='es')
args.add_argument('--salida', type=Path, default=Path(__file__).resolve().parents[2] / 'assets' / 'img')
args.add_argument('--pagina', type=Path, metavar='DIR', help='sólo los archivos de la página con el centro vivo, en DIR')
args = args.parse_args()


def tx(s):
    """El texto en el idioma pedido. Los números pasan tal cual."""
    if args.lang == 'es' or s in MISMOS or s.isdigit():
        return s
    if s not in EN:
        raise SystemExit(f'falta en EN: {s!r}')
    return EN[s]


partes = []
rnd = random.Random(SEMILLA)


def t(x, y, s, size=18, color=BLANCO, anchor='start', spacing=0, weight='normal', clase=''):
    # detrás, un rectángulo negro del tamaño del renglón: el halo sólo rodea cada letra y por los
    # espacios de la monoespaciada se colaban los anillos. Ancho por la fuente: 0.6 em por letra.
    s = tx(s)
    ancho = len(s) * (0.6 * size + spacing)
    x0 = x if anchor == 'start' else x - ancho if anchor == 'end' else x - ancho / 2
    tapa = f'tapa {clase}'.strip()
    partes.append(f'<rect class="{tapa}" x="{x0 - 8:.1f}" y="{y - size:.1f}" width="{ancho + 16:.1f}" '
                  f'height="{1.5 * size:.1f}" fill="{NEGRO}"/>')   # alto de más: se enciman y no queda rendija
    clase = f' class="{clase}"' if clase else ''
    partes.append(
        f'<text{clase} x="{x:.1f}" y="{y:.1f}" font-size="{size}" fill="{color}" text-anchor="{anchor}" '
        f'letter-spacing="{spacing}" font-weight="{weight}" paint-order="stroke" '
        f'stroke="{NEGRO}" stroke-width="{HALO}" stroke-linejoin="round">{escape(s)}</text>')


def ruta(pts, cerrada=False):
    d = 'M ' + ' L '.join(f'{x:.1f} {y:.1f}' for x, y in pts)
    return d + (' Z' if cerrada else '')


def linea(pts, color=BLANCO, grosor=1, dash=''):
    dash = f' stroke-dasharray="{dash}"' if dash else ''
    partes.append(f'<path d="{ruta(pts)}" fill="none" stroke="{color}" stroke-width="{grosor}" '
                  f'stroke-linecap="round"{dash}/>')


def polar(ang, r, centro=C):
    a = math.radians(ang)
    return centro[0] + r * math.cos(a), centro[1] + r * math.sin(a)


def separados(t1, t2, margen=10):
    """Dos triángulos no se tocan si algún eje los separa, con margen (ejes separadores)."""
    for tri in (t1, t2):
        for k in range(3):
            (x1, y1), (x2, y2) = tri[k], tri[(k + 1) % 3]
            nx, ny = y2 - y1, x1 - x2
            n = math.hypot(nx, ny)
            nx, ny = nx / n, ny / n
            a = [px * nx + py * ny for px, py in t1]
            b = [px * nx + py * ny for px, py in t2]
            if max(a) + margen < min(b) or max(b) + margen < min(a):
                return True
    return False


def girar(p, centro, grados):
    a = math.radians(grados)
    x, y = p[0] - centro[0], p[1] - centro[1]
    return (centro[0] + x * math.cos(a) - y * math.sin(a),
            centro[1] + x * math.sin(a) + y * math.cos(a))


partes.append(f'<rect width="{W}" height="{H}" fill="{NEGRO}"/>')
partes.append(f'''<defs><marker id="punta" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="9"
markerHeight="9" orient="auto"><path d="M1 1 L8 5 L1 9" fill="none" stroke="{BLANCO}"/></marker></defs>''')

V = [polar(a, r * ESCALA) for a, r, _, _ in PASOS]

# --- instrumento: órbitas y escala de grados, como en el plano de una sonda ------------------
# va detrás de todo; los rótulos lo cortan con su halo negro
ORBITA = 650
partes.append(f'<circle cx="{C[0]}" cy="{C[1]}" r="{ORBITA}" fill="none" stroke="{GRIS}" stroke-width="1.6"/>')
partes.append(f'<circle cx="{C[0]}" cy="{C[1]}" r="{ORBITA + 26}" fill="none" stroke="{GRIS}" '
              f'stroke-width="1.4" stroke-dasharray="1.5 8"/>')
for g in range(0, 360, 5):
    largo = 22 if (g - 270) % 40 == 0 else 10 if g % 10 == 0 else 5   # los largos caen en los pasos
    color = BLANCO if largo == 22 else GRIS
    linea([polar(g, ORBITA), polar(g, ORBITA + largo)], color, 1.8 if largo == 22 else 1.2)
# ejes: una cruz fina que pasa por el centro de la superficie
for g in (0, 90, 180, 270):
    linea([polar(g, 250), polar(g, ORBITA - 14)], OSCURO, 0.8, '2 10')
# marcas de registro en las esquinas, como en una placa de imprenta
for x, y in ((50, 50), (W - 50, 50), (50, H - 50), (W - 50, H - 50)):
    partes.append(f'<circle cx="{x}" cy="{y}" r="9" fill="none" stroke="{GRIS}" stroke-width="1"/>')
    linea([(x - 16, y), (x + 16, y)], GRIS, 1)
    linea([(x, y - 16), (x, y + 16)], GRIS, 1)
linea(V, OSCURO, 1, '2 8')

# --- el cuerpo de la sonda: un anillo alrededor de la superficie, del que salen los paneles ---
CUBO = 285        # radio del anillo
PANEL = 345       # a qué distancia del centro empieza cada panel (su orilla de adentro)
partes.append(f'<circle cx="{C[0]}" cy="{C[1]}" r="{CUBO}" fill="none" stroke="{GRIS}" stroke-width="1.4"/>')
partes.append(f'<circle cx="{C[0]}" cy="{C[1]}" r="{CUBO - 10}" fill="none" stroke="{OSCURO}" '
              f'stroke-width="1" stroke-dasharray="3 6"/>')


def mezcla(p, q, f):
    return p[0] + (q[0] - p[0]) * f, p[1] + (q[1] - p[1]) * f


def hacia(p, q, d):
    """p movido d unidades hacia q."""
    return mezcla(p, q, d / math.dist(p, q))

# --- esquirlas del abanico -----------------------------------------------------------
copias = {i: [] for i in range(len(V))}
colocar = random.Random(SEMILLA)
puestos = []
for i in range(len(V)):
    sig = (i + 1) % len(V)
    a, b = V[i], V[sig]
    ang_a, ang_b = PASOS[i][0], PASOS[sig][0]
    if ang_b < ang_a:
        ang_b += 360
    br = math.radians((ang_a + ang_b) / 2)
    # se prueba hasta que la esquirla no se encime con ninguna ya puesta
    for intento in range(400):
        holgura = 1 + intento / 100
        # todas igual: misma distancia, sin corrimiento de lado, mismo giro
        d = 85 * ESCALA * holgura
        tg = 0
        dx = math.cos(br) * d - math.sin(br) * tg
        dy = math.sin(br) * d + math.cos(br) * tg
        tri = [(p[0] + dx, p[1] + dy) for p in (C, a, b)]
        cen = (sum(p[0] for p in tri) / 3, sum(p[1] for p in tri) / 3)
        tri = [girar(p, cen, GIRO) for p in tri]
        if all(separados(tri, otro) for otro in puestos):
            break
    else:
        raise SystemExit(f'la esquirla {i} no cabe sin encimarse')
    puestos.append(tri)
    cen = (sum(p[0] for p in tri) / 3, sum(p[1] for p in tri) / 3)
    copias[i].append(tri[1])
    copias[sig].append(tri[2])

    # la esquirla pierde la punta y queda como panel: se corta donde su centro llega a PANEL
    centro_orilla = mezcla(tri[1], tri[2], 0.5)
    lo, hi = 0.0, 1.0
    for _ in range(40):
        f = (lo + hi) / 2
        m = mezcla(tri[0], centro_orilla, f)
        lo, hi = (f, hi) if math.dist(m, C) < PANEL else (lo, f)
    ia, ib = mezcla(tri[0], tri[1], f), mezcla(tri[0], tri[2], f)
    panel = [ia, tri[1], tri[2], ib]

    clip = f'esquirla{i}'
    partes.append(f'<clipPath id="{clip}"><path d="{ruta(panel, True)}"/></clipPath>')
    if TRAMA[i] in ('rayas', 'orilla'):
        ang = (math.degrees(math.atan2(tri[2][1] - tri[1][1], tri[2][0] - tri[1][0])) + 90
               if TRAMA[i] == 'orilla' else rnd.uniform(0, 180))
        rayas = []
        for k in range(-800, 800, 11):
            p1 = girar((cen[0] + k, cen[1] - 800), cen, ang)
            p2 = girar((cen[0] + k, cen[1] + 800), cen, ang)
            rayas.append(f'M {p1[0]:.1f} {p1[1]:.1f} L {p2[0]:.1f} {p2[1]:.1f}')
        partes.append(f'<path d="{" ".join(rayas)}" stroke="{GRIS}" stroke-width="0.8" '
                      f'clip-path="url(#{clip})"/>')
    elif TRAMA[i] == 'puntos':
        puntos = []
        for _ in range(420):
            u, w = rnd.random(), rnd.random()
            if u + w > 1:
                u, w = 1 - u, 1 - w
            x = tri[0][0] + u * (tri[1][0] - tri[0][0]) + w * (tri[2][0] - tri[0][0])
            y = tri[0][1] + u * (tri[1][1] - tri[0][1]) + w * (tri[2][1] - tri[0][1])
            puntos.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="{rnd.uniform(0.6, 1.5) * 1.15:.1f}"/>')
        partes.append(f'<g fill="{GRIS}">' + ''.join(puntos) + '</g>')

    linea([tri[1], ia, ib, tri[2]], GRIS, 1)
    for k in (1 / 3, 2 / 3):     # costillas: el panel en tres celdas
        linea([mezcla(ia, ib, k), mezcla(tri[1], tri[2], k)], GRIS, 1.6)
    # brazo doble del anillo al panel
    mi = mezcla(ia, ib, 0.5)
    ang_b = math.atan2(mi[1] - C[1], mi[0] - C[0])
    nx, ny = -math.sin(ang_b) * 4, math.cos(ang_b) * 4
    raiz = polar(math.degrees(ang_b), CUBO)
    for sgn in (1, -1):
        linea([(raiz[0] + sgn * nx, raiz[1] + sgn * ny), (mi[0] + sgn * nx, mi[1] + sgn * ny)], GRIS, 1.2)
    if i == REGRESO:
        linea([tri[1], tri[2]], BLANCO, 2.4, '2 8')
        regreso = ((tri[1][0] + tri[2][0]) / 2, (tri[1][1] + tri[2][1]) / 2)
    elif i in OPCIONAL:
        linea([tri[1], tri[2]], BLANCO, 2.4, '10 7')
    else:
        linea([tri[1], tri[2]], BLANCO, 3)
    m = ((tri[1][0] + tri[2][0]) / 2, (tri[1][1] + tri[2][1]) / 2)
    ang = math.degrees(math.atan2(tri[2][1] - tri[1][1], tri[2][0] - tri[1][0]))
    partes.append(f'<path d="M -8 -8 L 6 0 L -8 8" transform="translate({m[0]:.1f} {m[1]:.1f}) '
                  f'rotate({ang:.1f})" fill="none" stroke="{BLANCO}" stroke-width="2.2"/>')

for i, v in enumerate(V):
    for c in copias[i]:
        linea([v, c], GRIS, 1, '2 5')
        partes.append(f'<circle cx="{c[0]:.1f}" cy="{c[1]:.1f}" r="6" fill="{BLANCO}"/>')
    partes.append(f'<circle cx="{v[0]:.1f}" cy="{v[1]:.1f}" r="5" fill="{NEGRO}" '
                  f'stroke="{BLANCO}" stroke-width="1.5"/>')

# --- el centro: una superficie recta, en rejilla -------------------------------------------
inicio_centro = len(partes)
L = 185   # medio lado: la diagonal (262) cabe dentro del anillo
# sin distorsión: un cuadrado recto, los atractores en medio de cada lado y al centro
P = [(C[0] + dx * L, C[1] + dy * L) for dy in (-1, 0, 1) for dx in (-1, 0, 1)]

def parche(u, v):
    b = lambda s: ((1 - s) ** 2, 2 * s * (1 - s), s ** 2)
    bu, bv = b(u), b(v)
    return (sum(bv[j] * bu[i] * P[j * 3 + i][0] for j in range(3) for i in range(3)),
            sum(bv[j] * bu[i] * P[j * 3 + i][1] for j in range(3) for i in range(3)))


borde = ([parche(s / 30, 0) for s in range(31)] + [parche(1, s / 30) for s in range(31)] +
         [parche(1 - s / 30, 1) for s in range(31)] + [parche(0, 1 - s / 30) for s in range(31)])
partes.append(f'<path d="{ruta(borde, True)}" fill="{NEGRO}"/>')


# --- la rejilla de calibración, la de todo quad nuevo (buildGridTexture() en sketch.js) ------
# se dibuja en el espacio u, v del parche, así que se deforma igual que la superficie
def curva(f, n=48):
    return [parche(*f(k / n)) for k in range(n + 1)]


# tablero tenue cada 1/8: no está en la rejilla de la app, pero hace legible cómo se estira
for a in range(8):
    for b in range(8):
        if (a + b) % 2:
            u0, u1, v0, v1 = a / 8, (a + 1) / 8, b / 8, (b + 1) / 8
            celda = (curva(lambda s: (u0 + s * (u1 - u0), v0), 6) + curva(lambda s: (u1, v0 + s * (v1 - v0)), 6)
                     + curva(lambda s: (u1 - s * (u1 - u0), v1), 6) + curva(lambda s: (u0, v1 - s * (v1 - v0)), 6))
            partes.append(f'<path d="{ruta(celda, True)}" fill="#161616"/>')
for k in range(1, 16, 2):          # cada 1/16, apenas visible
    linea(curva(lambda s: (k / 16, s)), OSCURO, 0.8)
    linea(curva(lambda s: (s, k / 16)), OSCURO, 0.8)
linea(curva(lambda s: (s, s)), GRIS, 1)          # diagonales: acusan si quedó torcido
linea(curva(lambda s: (1 - s, s)), GRIS, 1)
for k in range(1, 8):              # cada 1/8, coincide con la teselación
    linea(curva(lambda s: (k / 8, s)), BLANCO, 1.3)
    linea(curva(lambda s: (s, k / 8)), BLANCO, 1.3)
linea(curva(lambda s: (0.5 + 0.375 * math.cos(2 * math.pi * s), 0.5 + 0.375 * math.sin(2 * math.pi * s)), 96),
      BLANCO, 2.4)                 # círculo inscrito: la deformación se lee mejor en una curva
# marca de orientación arriba a la izquierda: rompe la simetría en los dos ejes
linea(curva(lambda s: (0.035 + s * 0.17, 0.035), 8) , BLANCO, 6)
linea(curva(lambda s: (0.035, 0.035 + s * 0.17), 8), BLANCO, 6)
partes.append(f'<path d="{ruta(borde, True)}" fill="none" stroke="{BLANCO}" stroke-width="5"/>')
for j in range(3):
    linea([P[j * 3 + i] for i in range(3)], GRIS, 1, '2 6')
    linea([P[i * 3 + j] for i in range(3)], GRIS, 1, '2 6')
for k, (x, y) in enumerate(P):
    if k in (0, 2, 6, 8):
        partes.append(f'<circle cx="{x:.1f}" cy="{y:.1f}" r="8" fill="{BLANCO}" stroke="{NEGRO}" stroke-width="2.5"/>')
    else:
        partes.append(f'<path d="M {x:.1f} {y - 9:.1f} L {x + 9:.1f} {y:.1f} L {x:.1f} {y + 9:.1f} '
                      f'L {x - 9:.1f} {y:.1f} Z" fill="{NEGRO}" stroke="{BLANCO}" stroke-width="2"/>')
abajo = max(y for _, y in borde)
partes.append(f'<rect x="{C[0] - 190}" y="{abajo + 18}" width="380" height="82" fill="{NEGRO}"/>')
t(C[0], abajo + 42, 'UNA SUPERFICIE', 20, BLANCO, 'middle', 4, 'bold')
t(C[0], abajo + 66, 'en rejilla, para calibrar', 17, GRIS, 'middle')
t(C[0], abajo + 90, '● esquina   ◇ la curva sin tocarla', 16, GRIS, 'middle')

fin_centro = len(partes)

# --- rótulos de los pasos -------------------------------------------------------------------
MARGEN_IZQ, MARGEN_DER = 110, W - 110
ROTULOS = []
for i, (ang, r, paso, renglones) in enumerate(PASOS):
    lejos = max([r * ESCALA] + [math.dist(C, c) for c in copias[i]])
    x, y = polar(ang, lejos + 72)
    c = math.cos(math.radians(ang))
    anchor = 'start' if c > 0.3 else 'end' if c < -0.3 else 'middle'
    if anchor == 'middle':
        y += 18 if math.sin(math.radians(ang)) > 0 else -64
    else:
        y -= (54 + len(renglones) * 22) / 2 - 30   # el bloque, centrado en el punto
    # nada pasa del margen de 110 que respetan el título y el pie
    ancho = max(15.6 * len(tx(paso)), 10.2 * max(len(tx(r)) for r in renglones))
    if anchor == 'start':
        x = min(x, MARGEN_DER - ancho)
    elif anchor == 'end':
        x = max(x, MARGEN_IZQ + ancho)
    else:
        x = min(max(x, MARGEN_IZQ + ancho / 2), MARGEN_DER - ancho / 2)
    ROTULOS.append((x, y, anchor, ancho))

# guías: del punto hueco, donde estaba el vértice, a su rótulo. Un paso es un vértice de la forma,
# no un panel; sin la guía el número parecía caer entre dos paneles. Es radial: pasa entre las dos
# copias del punto y llega al bloque, que está centrado en esa misma línea. Va antes que los textos
# para que el rectángulo del rótulo la corte.
GUIAS = []
for i, (ang, r, _, _) in enumerate(PASOS):
    lejos = max([r * ESCALA] + [math.dist(C, c) for c in copias[i]])
    GUIAS.append([hacia(V[i], C, -9), polar(ang, lejos + 72)])
    linea(GUIAS[-1], GRIS, 1)

for i, ((x, y, anchor, _), (_, _, paso, renglones)) in enumerate(zip(ROTULOS, PASOS)):
    t(x, y, str(i + 1), 46, BLANCO, anchor, clase='numero')
    t(x, y + 30, paso, 21, BLANCO, anchor, 3, 'bold')
    for k, renglon in enumerate(renglones):
        t(x, y + 54 + k * 22, renglon, 17, GRIS, anchor)

# --- el regreso: la orilla punteada de 9 a 1 -----------------------------------------------
hx, hy = regreso[0] - 100, regreso[1] - 150   # arriba del regreso, entre los rótulos 9 y 1
t(hx, hy - 8, 'para seguir otro día', 20, BLANCO, 'middle', 2)
t(hx, hy + 16, '↑ Cargar sesión', 17, GRIS, 'middle')
t(hx, hy + 38, 'y sigues donde ibas', 17, GRIS, 'middle')

# --- esquirlas sueltas ------------------------------------------------------------------------
inicio_esquirlas = len(partes)
# cada una con ↗, como los enlaces de la bienvenida de la app: antes eran triángulos girados al
# azar y se leían como botones de play
for x, y, nombre, sub in ESQUIRLAS:
    cx, cy, m = x + 8, y - 5, 8
    partes.append(f'<path d="M {cx - m} {cy + m} L {cx + m} {cy - m} M {cx - m + 4} {cy - m} '
                  f'L {cx + m} {cy - m} L {cx + m} {cy + m - 4}" fill="none" stroke="{BLANCO}" '
                  f'stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>')
    t(x + 34, y + 2, nombre, 18, BLANCO, 'start', 1, 'bold')
    t(x + 34, y + 24, sub, 16, GRIS)

# --- márgenes ---------------------------------------------------------------------------------
fin_esquirlas = inicio_titulo = len(partes)
t(110, 130, 'MINIMAPPER', 38, BLANCO, 'start', 8, 'bold')
t(110, 168, 'NUEVE PASOS', 20, BLANCO, 'start', 5)
t(110, 206, 'cada paso es un punto de la forma', 17, GRIS)
fin_titulo = len(partes)

inicio_leyenda = len(partes)
lx, ly = 1690, 120
linea([(lx - 34, ly - 6), (lx, ly - 6)], BLANCO, 3)
t(lx - 48, ly, 'el recorrido', 17, BLANCO, 'end')
linea([(lx - 34, ly + 22), (lx, ly + 22)], BLANCO, 2.4, '10 7')
t(lx - 48, ly + 28, 'opcional', 17, BLANCO, 'end')
linea([(lx - 34, ly + 50), (lx, ly + 50)], BLANCO, 2.4, '2 8')    # como la orilla 9 → 1
t(lx - 48, ly + 56, 'el regreso, otro día', 17, BLANCO, 'end')
partes.append(f'<circle cx="{lx - 17}" cy="{ly + 78}" r="5" fill="{NEGRO}" stroke="{BLANCO}" stroke-width="1.5"/>')
t(lx - 48, ly + 84, 'dónde estaba el punto', 17, BLANCO, 'end')

fin_leyenda = inicio_pie = len(partes)
t(110, 1690, 'Firefox o Chrome · un proyector · nada que instalar.', 17, GRIS)
t(110, 1714, 'Funciona sin red una vez cargada; los enlaces sí la necesitan.', 17, GRIS)
t(1690, 1690, 'minimapper.ocelotl.cc', 17, GRIS, 'end')
t(1690, 1714, 'diciembre 2026 · AGPL-3.0', 17, GRIS, 'end')

def svg_de(lista):
    return (f'<svg xmlns="http://www.w3.org/2000/svg" width="{W}" height="{H}" viewBox="0 0 {W} {H}" '
            f'font-family="{FUENTE}">\n' + '\n'.join(lista) + '\n</svg>\n')


def en_trazos(lista, destino, titulo=''):
    """El SVG con el texto convertido en trazos (inkscape): se ve igual sin la fuente."""
    with tempfile.TemporaryDirectory() as tmp:
        fuente = Path(tmp, 'fuente.svg')
        fuente.write_text(svg_de(lista).replace('>\n', '>\n' + titulo + '\n', 1) if titulo else svg_de(lista),
                          encoding='utf-8')
        subprocess.run(['inkscape', str(fuente), '--export-text-to-path', '--export-plain-svg', '-o', str(destino)],
                       check=True, capture_output=True)
    print(destino)


if args.pagina:
    # la página (tour/): el diagrama sin el centro, sin título ni pie, y los datos
    args.pagina.mkdir(parents=True, exist_ok=True)
    fondo = partes[:inicio_centro] + partes[fin_centro:inicio_titulo] + partes[fin_titulo:inicio_pie]
    en_trazos(fondo, args.pagina / f'fondo-{args.lang}.svg')
    # en el teléfono el texto del diagrama no se lee: va sin él (la lista lo repite), con los números
    mudo = partes[:inicio_centro] + partes[fin_centro:inicio_esquirlas]
    mudo = [x for x in mudo if not x.startswith(('<text', '<rect class="tapa')) or 'numero' in x]
    en_trazos(mudo, args.pagina / 'fondo-mudo.svg')
    # dónde cae cada paso, para el zoom del recorrido: el vértice y la caja de su rótulo
    cajas = []
    for (x, y, anchor, ancho), (_, _, paso, renglones) in zip(ROTULOS, PASOS):
        x0 = x if anchor == 'start' else x - ancho if anchor == 'end' else x - ancho / 2
        cajas.append([round(x0), round(y - 46), round(x0 + ancho), round(y + 54 + (len(renglones) - 1) * 22 + 6)])
    datos = {
        'tam': W, 'centro': C, 'puntos': [[round(x, 1), round(y, 1)] for x, y in P],
        'pasos': [{'nombre': tx(n), 'renglones': [tx(x) for x in r], 'opcional': i - 1 in OPCIONAL,  # la orilla que llega al paso
                   'vertice': [round(V[i][0]), round(V[i][1])], 'rotulo': cajas[i]}
                  for i, (_, _, n, r) in enumerate(PASOS)],
        'esquirlas': [{'nombre': n, 'texto': tx(t_), 'url': ENLACES.get(n)} for _, _, n, t_ in ESQUIRLAS],
    }
    destino = args.pagina / f'datos-{args.lang}.js'
    destino.write_text('// lo escribe tools/diagramas/pasos.py; no editar a mano\nwindow.DATOS = '
                       + json.dumps(datos, ensure_ascii=False) + ';\n', encoding='utf-8')
    print(destino)
    raise SystemExit


args.salida.mkdir(parents=True, exist_ok=True)
base = 'minimapper-pasos' if args.lang == 'es' else f'minimapper-pasos-{args.lang}'
publicado, png = args.salida / f'{base}.svg', args.salida / f'{base}.png'
# el título del SVG: lo que lee un lector de pantalla, ya que el texto se vuelve trazos
titulo = f'<title>MiniMapper · {escape(tx("NUEVE PASOS").capitalize())}</title>'
en_trazos(partes, publicado, titulo)
with tempfile.TemporaryDirectory() as tmp:
    svg = Path(tmp, 'pasos.svg')
    svg.write_text(svg_de(partes), encoding='utf-8')
    subprocess.run(['inkscape', str(svg), '-o', str(png), '-w', str(W)], check=True, capture_output=True)
print(png)
