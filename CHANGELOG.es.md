[English](CHANGELOG.md) · **Español**

# Cambios

## 1.0.0 — sin publicar

La primera versión con número: lo que hace MiniMapper después de dos semestres en el salón.

**Superficies**
- Quads como parches curvos: las esquinas rojas van sobre la superficie y los intermedios
  amarillos curvan los bordes. Formas libres, un clic por punto. M + clic mueve una superficie
  entera; CTRL+Z deshace.
- Toda superficie nueva empieza como rejilla de calibración.

**Fuentes**, una por superficie: Hydra (cuatro salidas, o0–o3), video e imagen de un archivo o
un enlace, cámara, pantalla, un carrusel de imágenes que avanza con un aplauso y un sketch de
p5. Los enlaces de Giphy, Dropbox y sitios parecidos se traducen al archivo; YouTube y los
demás dicen por qué no sirven.

**Cada superficie** tiene nivel, saturación y tinte, y puede mostrar sólo una parte de su
fuente (la mitad izquierda o la derecha).

**Escenas**, cada una con su duración, una vez, en bucle o al azar.

**Salidas**
- *Presentar* abre la imagen en otra ventana para el proyector, y sigue al editor mientras
  trabajas. Doble clic: pantalla completa.
- Dos salidas lado a lado, a 1280×800 o 1920×1080, como un solo lienzo. Hydra lleva el mismo
  reloj en las dos, y cada salida tiene su corrección de color y sus patrones de prueba.

**Interacción**
- Mouse, cámara (cercanía, movimiento), manos, silueta y micrófono dan lecturas de 0 a 1.
  Mueven el nivel, la saturación o el tinte de una superficie, reproducen un video, cambian de
  escena y ponen el volumen o la velocidad de una pista de sonido.
- En Hydra: `sensor.cercania`, `rampa('cercania', 2)` y la silueta como fuente. La cámara y
  las manos corren en el navegador; nada se graba ni sale de la computadora.

**Las sesiones** se guardan solas en el navegador, y *Guardar sesión* descarga un `.json` para
llevarlo a otro lado.

**Además**
- Interfaz en español e inglés.
- Cinco sesiones de ejemplo, que se abren desde la bienvenida o con `?example=`.
- Funciona sin red una vez cargada, si se sirve.
- `fuentes.js`, una biblioteca para usar archivos propios y enlaces de Giphy en el editor de
  Hydra.
- Código en AGPL-3.0 o posterior; documentación e imágenes en CC BY-SA 4.0.

**Límites conocidos**
- Los archivos cargados del disco no sobreviven a recargar: hay que volver a cargarlos, o
  usar un enlace.
- Con dos salidas, el feedback de Hydra, los números al azar, los contadores y los videos no
  van sincronizados entre proyectores. Los contadores se escriben con `time`.
- En Windows, conectar un proyector puede hacer que el navegador suelte los gráficos: el
  trabajo queda guardado y al recargar vuelve.
