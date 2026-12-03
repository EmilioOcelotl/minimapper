#!/usr/bin/env python3
"""Los textos de la interfaz, de ida y vuelta entre i18n.js y una tabla de org-mode.

    python3 tools/textos/textos.py exportar [tabla.org]   i18n.js → tabla
    python3 tools/textos/textos.py importar [tabla.org]   tabla → i18n.js

La tabla por omisión es notas/textos.org (notas/ no entra a git). i18n.js sigue siendo la
única fuente: la tabla es una vista para editar cómodo, en Emacs o en cualquier editor de
texto. Después de importar, `git diff i18n.js` muestra exactamente qué cambió.

Los textos de hasta LARGO caracteres van en una tabla por sección. Los más largos, debajo,
en «Textos largos», con un título por clave y cada idioma en párrafo, para leerlos enteros
sin ensanchar columnas. Importar acepta un texto en cualquiera de los dos lugares.

Sin dependencias: sólo Python 3.
"""

import re
import sys
from pathlib import Path

RAIZ = Path(__file__).resolve().parents[2]
I18N = RAIZ / 'i18n.js'
TABLA = RAIZ / 'notas' / 'textos.org'
IDIOMAS = ('es', 'en')
LARGO = 60     # un texto más largo que esto va fuera de la tabla, como párrafo
RENGLON = 78   # ancho al que se parten esos párrafos

# Una entrada de TEXTOS ocupa una línea:   'clave':   { es: '…', en: '…' },
ENTRADA = re.compile(r"^(\s*'([\w.]+)':\s*)\{(.*)\},\s*$")
CAMPO = re.compile(r"(\w+): '((?:[^'\\]|\\.)*)'")
SECCION = re.compile(r"^\s*// (.+)$")

# En «Textos largos»:   *** clave   y debajo   - es :: texto   (los renglones que siguen, con sangría)
TITULO_CLAVE = re.compile(r'^\*{3} ([\w.]+)\s*$')
ITEM = re.compile(r'^- (\w+) ::(?: (.*))?$')
# Una palabra que al empezar un renglón org leería como otra cosa: viñeta, comentario, tabla, cajón.
NO_EMPIEZA = re.compile(r'^([-+*#|]|\d+[.)]$|:\w*:$)')


def desde_js(s):
    return re.sub(r"\\(.)", r"\1", s)


def a_js(s):
    return s.replace('\\', '\\\\').replace("'", "\\'")


def a_org(s):
    return s.replace('|', '\\vert{}')


def desde_org(s):
    return s.replace('\\vert{}', '|')


def partir(prefijo, texto):
    """El texto en renglones de RENGLON, con sangría de dos espacios después del primero."""
    if not texto:
        return [prefijo]
    renglones, actual = [], [prefijo]
    for palabra in texto.split(' '):
        if len(' '.join(actual + [palabra])) > RENGLON and len(actual) > 1:
            siguiente = [palabra]
            if NO_EMPIEZA.match(palabra) and len(actual) > 2:
                siguiente.insert(0, actual.pop())
            renglones.append(' '.join(actual))
            actual = [' '] + siguiente   # ' '.join da los dos espacios de sangría
        else:
            actual.append(palabra)
    renglones.append(' '.join(actual))
    return renglones


def leer_js():
    """Las líneas de i18n.js y, dentro de TEXTOS, las secciones con sus entradas."""
    lineas = I18N.read_text(encoding='utf-8').split('\n')
    inicio = lineas.index('const TEXTOS = {')
    fin = lineas.index('};', inicio)
    secciones, entradas = [], {}
    for n in range(inicio + 1, fin):
        linea = lineas[n]
        m = SECCION.match(linea)
        if m:
            secciones.append((m.group(1), []))
            continue
        m = ENTRADA.match(linea)
        if m:
            textos = {k: desde_js(v) for k, v in CAMPO.findall(m.group(3))}
            if not secciones:
                secciones.append(('Sin sección', []))
            secciones[-1][1].append(m.group(2))
            entradas[m.group(2)] = {'linea': n, 'prefijo': m.group(1), 'textos': textos}
        elif linea.strip():
            sys.exit(f'i18n.js:{n + 1}: no entiendo esta línea dentro de TEXTOS:\n  {linea}')
    return lineas, secciones, entradas


def tabla_org(secciones, entradas):
    total = len(entradas)
    salida = [
        '#+TITLE: Textos de la interfaz',
        '#+STARTUP: showall',
        '',
        f'{total} textos, generados de i18n.js. Al terminar:',
        '=python3 tools/textos/textos.py importar=, y revisar con =git diff i18n.js=.',
        '',
        '- TAB y S-TAB: celda siguiente y anterior; realinean la tabla.',
        f'- Los textos de más de {LARGO} caracteres van debajo de cada tabla, en «Textos largos».',
        '  El texto sigue después de =::= y puede ocupar varios renglones, con sangría;',
        '  M-q lo vuelve a acomodar.',
        '- No cambiar las claves. Lo que va entre {llaves} lo pone la app.',
        '- Si en está vacío, la app usa el español. En las tablas, \\vert{} es una barra vertical.',
        '',
    ]
    for titulo, claves in secciones:
        salida += [f'* {titulo}', '']
        largo = lambda c: any(len(t) > LARGO for t in entradas[c]['textos'].values())
        cortas = [c for c in claves if not largo(c)]
        largas = [c for c in claves if largo(c)]
        if cortas:
            filas = [('clave', 'es', 'en')]
            for clave in cortas:
                t = entradas[clave]['textos']
                filas.append((clave, a_org(t.get('es', '')), a_org(t.get('en', ''))))
            anchos = [max(len(f[i]) for f in filas) for i in range(3)]
            linea = lambda f: '| ' + ' | '.join(c.ljust(anchos[i]) for i, c in enumerate(f)) + ' |'
            salida += [linea(filas[0]), '|' + '+'.join('-' * (a + 2) for a in anchos) + '|']
            salida += [linea(f) for f in filas[1:]]
            salida.append('')
        if largas:
            salida += ['** Textos largos', '']
            for clave in largas:
                t = entradas[clave]['textos']
                salida.append(f'*** {clave}')
                for idioma in IDIOMAS:
                    salida += partir(f'- {idioma} ::', t.get(idioma, ''))
                salida.append('')
    return '\n'.join(salida)


def exportar(ruta):
    _, secciones, entradas = leer_js()
    for clave, e in entradas.items():
        for idioma, texto in e['textos'].items():
            if texto != texto.strip():
                sys.exit(f"{clave} ({idioma}) empieza o termina con espacio, y org lo borraría. "
                         'Pon el espacio en el código, no en el texto.')
    nuevo = tabla_org(secciones, entradas)
    if ruta.exists() and '--forzar' not in sys.argv:
        viejo = ruta.read_text(encoding='utf-8')
        # Cambió la tabla si un texto que está en los dos lados es distinto. Una clave que sólo
        # está en i18n.js es nueva en el código, y una que sólo está en la tabla se borró allá.
        tabla = leer_tabla(viejo)
        if viejo != nuevo and any(c in entradas and entradas[c]['textos'] != t for c, t in tabla.items()):
            sys.exit(f'{ruta} tiene cambios que no están en i18n.js. Impórtalos primero, '
                     'o vuelve a exportar con --forzar para descartarlos.')
    ruta.parent.mkdir(parents=True, exist_ok=True)
    ruta.write_text(nuevo, encoding='utf-8')
    print(f'{len(entradas)} textos → {ruta}')


def leer_tabla(texto):
    """{clave: {'es': …, 'en': …}} de las tablas y de los textos largos del archivo."""
    tabla = {}
    larga = None     # la clave de «*** clave», mientras se leen sus párrafos
    campo = None     # el idioma cuyo párrafo sigue en el renglón de abajo
    for n, original in enumerate(texto.split('\n'), 1):
        linea = original.strip()
        m = TITULO_CLAVE.match(original)
        if m:
            larga, campo = m.group(1), None
            if larga in tabla:
                sys.exit(f'línea {n}: la clave {larga} está dos veces')
            tabla[larga] = {}
            continue
        if original.startswith('*'):
            larga = campo = None
            continue
        if larga:
            m = ITEM.match(original)
            if m:
                campo = m.group(1)
                if campo not in IDIOMAS or campo in tabla[larga]:
                    sys.exit(f'línea {n}: en {larga}, «{campo}» no es un idioma o está dos veces '
                             f'(son {" y ".join(IDIOMAS)}):\n  {original}')
                tabla[larga][campo] = (m.group(2) or '').strip()
            elif campo and linea and original[0] in ' \t':
                tabla[larga][campo] = (tabla[larga][campo] + ' ' + linea).strip()
            elif linea:
                sys.exit(f'línea {n}: en {larga} sólo van «- es ::» y «- en ::», y lo que sigue '
                         f'a cada uno con sangría:\n  {original}')
            else:
                campo = None
            continue
        if not linea.startswith('|') or linea.startswith('|-'):
            continue
        celdas = [c.strip() for c in linea.strip('|').split('|')]
        if celdas[:1] == ['clave'] or all(c == '' or re.fullmatch(r'<\d+>', c) for c in celdas):
            continue   # encabezado o fila de anchos
        if len(celdas) != 3:
            sys.exit(f'línea {n}: la fila tiene {len(celdas)} columnas y deben ser 3 '
                     f'(¿una barra vertical en el texto? escríbela \\vert{{}}):\n  {linea}')
        clave, es, en = celdas
        if clave in tabla:
            sys.exit(f'línea {n}: la clave {clave} está dos veces')
        tabla[clave] = {k: desde_org(v) for k, v in (('es', es), ('en', en)) if v}
    return {c: {k: v for k, v in t.items() if v} for c, t in tabla.items()}


def importar(ruta):
    lineas, _, entradas = leer_js()
    tabla = leer_tabla(ruta.read_text(encoding='utf-8'))
    faltan = sorted(set(entradas) - set(tabla))
    sobran = sorted(set(tabla) - set(entradas))
    if faltan or sobran:
        sys.exit('La tabla no coincide con i18n.js; no se cambió nada.\n'
                 + (f'  faltan en la tabla: {", ".join(faltan)}\n' if faltan else '')
                 + (f'  no existen en i18n.js: {", ".join(sobran)}\n' if sobran else ''))
    sin_es = [c for c, t in tabla.items() if not t.get('es')]
    if sin_es:
        sys.exit(f'Sin texto en español: {", ".join(sin_es)}. No se cambió nada.')
    cambios = []
    for clave, e in entradas.items():
        nuevo = tabla[clave]
        if nuevo != e['textos']:
            cambios.append(clave)
        campos = ', '.join(f"{k}: '{a_js(nuevo[k])}'" for k in IDIOMAS if k in nuevo)
        lineas[e['linea']] = f"{e['prefijo']}{{ {campos} }},"
    I18N.write_text('\n'.join(lineas), encoding='utf-8')
    print(f'{len(cambios)} textos cambiados en i18n.js' + (': ' + ', '.join(cambios) if cambios else ''))
    if cambios:
        print('Revisa con: git diff i18n.js')


if __name__ == '__main__':
    args = [a for a in sys.argv[1:] if not a.startswith('--')]
    if not args or args[0] not in ('exportar', 'importar'):
        sys.exit(__doc__)
    ruta = Path(args[1]).resolve() if len(args) > 1 else TABLA
    exportar(ruta) if args[0] == 'exportar' else importar(ruta)
