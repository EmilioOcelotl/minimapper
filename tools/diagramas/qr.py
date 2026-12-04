#!/usr/bin/env python3
"""Los QR del recorrido (tour/): la app, la página misma y cada ejemplo, en los dos idiomas.

    python3 -m venv tools/diagramas/.venv
    tools/diagramas/.venv/bin/pip install segno
    tools/diagramas/.venv/bin/python tools/diagramas/qr.py

Escribe tour/qr/<nombre>-<lang>.svg, negro sobre blanco con su margen, que es lo que lee
cualquier teléfono. segno es Python puro y sólo hace falta aquí: la página no carga nada.
"""
from pathlib import Path

import segno

RAIZ = Path(__file__).resolve().parents[2]
SITIO = 'https://minimapper.ocelotl.cc/'
EJEMPLOS = ['01-calibrate', '02-sources', '03-texture', '04-two-projectors', '05-react']

salida = RAIZ / 'tour' / 'qr'
salida.mkdir(parents=True, exist_ok=True)
for lang in ('es', 'en'):
    enlaces = {'app': f'{SITIO}?lang={lang}', 'tour': f'{SITIO}tour/?lang={lang}'}
    enlaces.update({e: f'{SITIO}?example={e}&lang={lang}' for e in EJEMPLOS})
    for nombre, url in enlaces.items():
        destino = salida / f'{nombre}-{lang}.svg'
        qr = segno.make(url, error='m')
        qr.save(destino, kind='svg', scale=1, border=4, dark='#000', light='#fff', xmldecl=False, nl=False)
        # con viewBox se escala a cualquier tamaño en un <img>; crispEdges, sin rendijas entre módulos
        lado = qr.symbol_size(scale=1, border=4)[0]
        svg = destino.read_text(encoding='utf-8')
        destino.write_text(svg.replace(' class="segno"', f' viewBox="0 0 {lado} {lado}" shape-rendering="crispEdges"', 1),
                           encoding='utf-8')
        print(destino, url)
