#!/usr/bin/env python3
"""El favicon de MiniMapper: el cuadrado de la rejilla de calibración.

Es lo que muestra todo quad nuevo (buildGridTexture() en sketch.js) y el centro del sticker:
borde grueso, rejilla en cuartos, círculo inscrito y la marca de orientación arriba a la
izquierda, que rompe la simetría. El sticker es el emblema; esto es la firma chica.

    python3 tools/favicon/favicon.py [previa.png]

Escribe en assets/img/: favicon.ico (16, 32 y 48) y apple-touch-icon.png (180). 16 y 32 se
dibujan pixel por pixel, igual que 48, porque a ese tamaño una línea de medio pixel se ve borrosa:
a 16 sólo quedan el borde, la cruz y la marca; a 32 y 48 entra la rejilla en cuartos. 180, con
el círculo y las esquinas, se dibuja grande y se reduce. Con una ruta, escribe ahí una previa: cada tamaño ampliado, sobre claro y
oscuro. Sin más dependencias que PIL.
"""
import sys
from pathlib import Path

from PIL import Image, ImageDraw

RAIZ = Path(__file__).resolve().parents[2]
SALIDA = RAIZ / 'assets' / 'img'

NEGRO = (0, 0, 0, 255)
BLANCO = (255, 255, 255, 255)
GRIS = (138, 138, 138, 255)     # las líneas de adentro: que manden el borde y la marca
TENUE = (28, 28, 28, 255)       # el tablero, como en el sticker
NADA = (0, 0, 0, 0)


def esquinas(im, r):
    """Fondo con las esquinas redondas: transparenta lo que queda fuera del arco."""
    n = im.width
    for y in range(n):
        for x in range(n):
            cx = r - 0.5 if x < r else n - r - 0.5 if x >= n - r else None
            cy = r - 0.5 if y < r else n - r - 0.5 if y >= n - r else None
            if cx is not None and cy is not None and (x - cx) ** 2 + (y - cy) ** 2 > r * r:
                im.putpixel((x, y), NADA)


def rect(d, x0, y0, x1, y1, c):
    d.rectangle([x0, y0, x1, y1], fill=c)    # inclusivo, en pixeles


def chico16():
    im = Image.new('RGBA', (16, 16), NEGRO)
    d = ImageDraw.Draw(im)
    # borde de 1 px: 2..14, adentro 3..13 (11 px, con centro en 8)
    for k in (2, 14):
        rect(d, 2, k, 14, k, BLANCO)
        rect(d, k, 2, k, 14, BLANCO)
    rect(d, 3, 8, 13, 8, GRIS)                # la cruz: la rejilla a la mitad
    rect(d, 8, 3, 8, 13, GRIS)
    rect(d, 4, 4, 6, 4, BLANCO)               # la marca de orientación
    rect(d, 4, 4, 4, 6, BLANCO)
    esquinas(im, 2)
    return im


def chico32():
    im = Image.new('RGBA', (32, 32), NEGRO)
    d = ImageDraw.Draw(im)
    # borde de 2 px: 3..29, adentro 5..27 (23 px: cuatro celdas de 5 y tres líneas de 1)
    celdas = [5 + k * 6 for k in range(4)]
    for a, x in enumerate(celdas):            # tablero tenue
        for b, y in enumerate(celdas):
            if (a + b) % 2:
                rect(d, x, y, x + 4, y + 4, TENUE)
    for k in (10, 16, 22):
        rect(d, 5, k, 27, k, GRIS)
        rect(d, k, 5, k, 27, GRIS)
    for a, b in ((3, 4), (28, 29)):
        rect(d, 3, a, 29, b, BLANCO)
        rect(d, a, 3, b, 29, BLANCO)
    rect(d, 7, 7, 12, 8, BLANCO)              # la marca, de 2 px
    rect(d, 7, 7, 8, 12, BLANCO)
    esquinas(im, 4)
    return im


def chico48():
    im = Image.new('RGBA', (48, 48), NEGRO)
    d = ImageDraw.Draw(im)
    # borde de 3 px: 6..42, adentro 9..39 (31 px: cuatro celdas de 7 y tres líneas de 1)
    celdas = [9 + k * 8 for k in range(4)]
    for a, x in enumerate(celdas):
        for b, y in enumerate(celdas):
            if (a + b) % 2:
                rect(d, x, y, x + 6, y + 6, TENUE)
    for k in (16, 24, 32):
        rect(d, 9, k, 39, k, GRIS)
        rect(d, k, 9, k, 39, GRIS)
    for a, b in ((6, 8), (40, 42)):
        rect(d, 6, a, 42, b, BLANCO)
        rect(d, a, 6, b, 42, BLANCO)
    rect(d, 11, 11, 19, 13, BLANCO)           # la marca, de 3 px
    rect(d, 11, 11, 13, 19, BLANCO)
    esquinas(im, 6)
    return im


def grande(lado, redondo=True):
    """Como el centro del sticker, dibujado a 8× y reducido."""
    s = 8
    n = lado * s
    im = Image.new('RGBA', (n, n), NEGRO)
    d = ImageDraw.Draw(im)
    m = n * 0.17                              # margen
    q0, q1 = m, n - m
    L = q1 - q0
    w = L / 4
    for a in range(4):
        for b in range(4):
            if (a + b) % 2:
                d.rectangle([q0 + a * w, q0 + b * w, q0 + (a + 1) * w, q0 + (b + 1) * w], fill=TENUE)
    g = L * 0.022
    for k in (1, 2, 3):
        p = q0 + k * w
        d.rectangle([p - g / 2, q0, p + g / 2, q1], fill=BLANCO)
        d.rectangle([q0, p - g / 2, q1, p + g / 2], fill=BLANCO)
    c, r, gc = n / 2, L * 0.375, L * 0.035
    d.ellipse([c - r - gc / 2, c - r - gc / 2, c + r + gc / 2, c + r + gc / 2], outline=BLANCO, width=round(gc))
    b = L * 0.06                              # el borde
    d.rectangle([q0 - b / 2, q0 - b / 2, q1 + b / 2, q1 + b / 2], outline=BLANCO, width=round(b))
    o, ml, mg = q0 + L * 0.09, L * 0.21, L * 0.06   # la marca de orientación
    d.rectangle([o, o, o + ml, o + mg], fill=BLANCO)
    d.rectangle([o, o, o + mg, o + ml], fill=BLANCO)
    pr = L * 0.05                             # las esquinas, como puntos
    for x in (q0, q1):
        for y in (q0, q1):
            d.ellipse([x - pr, y - pr, x + pr, y + pr], fill=BLANCO)
    im = im.resize((lado, lado), Image.LANCZOS)
    if redondo:
        esquinas(im, round(lado * 0.14))
    return im


if __name__ == '__main__':
    i16, i32, i48 = chico16(), chico32(), chico48()
    # se guarda desde el más grande: PIL descarta los tamaños mayores que la imagen base
    i48.save(SALIDA / 'favicon.ico', sizes=[(16, 16), (32, 32), (48, 48)],
             append_images=[i16, i32])
    # iOS redondea las esquinas por su cuenta y no quiere transparencia
    toque = grande(180, redondo=False).convert('RGB')
    toque.save(SALIDA / 'apple-touch-icon.png', optimize=True)

    for nombre in ('favicon.ico', 'apple-touch-icon.png'):
        print(SALIDA / nombre)
    if len(sys.argv) < 2:
        sys.exit()
    # previa: cada tamaño ampliado sin suavizar, sobre una barra clara y una oscura
    tira = Image.new('RGB', (4 * 200 + 50, 2 * 200 + 30), (60, 60, 60))
    for fila, fondo in enumerate(((222, 222, 222), (40, 40, 40))):
        for k, im in enumerate((i16, i32, i48, toque.convert('RGBA'))):
            caja = Image.new('RGBA', im.size, fondo + (255,))
            caja.alpha_composite(im)
            caja = caja.convert('RGB').resize((192, 192), Image.NEAREST)
            tira.paste(caja, (10 + k * 210, 10 + fila * 210))
    tira.save(sys.argv[1])
    print(sys.argv[1])
