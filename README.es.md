![MiniMapper: cuatro superficies deformadas, cada una con su propio código de Hydra](/assets/img/minimapper-portada.jpg)

# MiniMapper

[English](README.md) · **Español**

MiniMapper es una herramienta de videomapping que corre directo en el navegador. Es libre y de
código abierto.

Dibujas superficies, las ajustas sobre un muro o un objeto y les pones Hydra, un sketch de p5,
video, imagen, cámara u otra ventana de la computadora. Las superficies pueden responder a la
cámara, a las manos, a la silueta de una persona o al micrófono, y el lienzo puede repartirse
entre dos proyectores.

Ábrela en [minimapper.ocelotl.cc](https://minimapper.ocelotl.cc/), sin cuenta ni instalación.

> Funciona mejor en **Chrome** o **Firefox**.

## Tour

![El tour de MiniMapper como una forma libre: abre, dibuja, calibra, elige la fuente, cambia la textura, presenta, ajusta en el muro, haz que reaccione, guarda](/assets/img/minimapper-pasos.svg)

Los [ejemplos](examples/README.es.md) son sesiones que empiezan en estos pasos. El [tour](https://minimapper.ocelotl.cc/tour/?lang=es) los recorre uno por uno.

## Abrirla en tu computadora

No hay build ni dependencias. Clona el repositorio y sirve la carpeta:

```bash
python3 -m http.server
```

y abre `http://localhost:8000`. También abre con doble clic en `index.html`, pero desde `file://`
el navegador no da micrófono, cámara ni captura de pantalla. Servida, además, queda disponible
sin conexión después de la primera carga.

Si editas el código, recarga con **CTRL + SHIFT + R**: una recarga normal sirve la versión
guardada en caché.

## Uso básico

![Modo edición: el panel con el código de cada superficie y los puntos de control a la vista](/assets/img/minimapper-edicion.jpg)

- Haz clic en ✦ (o **CTRL + SHIFT + H**) para entrar al modo edición. Otra vez para salir.
- El panel tiene tres pestañas: **mapear** (superficies y escenas), **interacción** y
  **salidas**. Arriba de ellas está **Presentar**; abajo, guardar y cargar sesión.
- La lengüeta ‹ del panel lo pliega sin salir del modo edición.

## Superficies

![Un quad en edición: el código de Hydra en el panel, la esquina y el atractor sobre la superficie](/assets/img/minimapper-codigo.jpg)

### Quad

Superficie cuadrangular con parche Bezier cuadrático (grilla 3×3 de puntos de control).

- Clic en **+ Quad**, luego clic y arrastra en el lienzo para definir el área. Soltar crea el
  quad; ESC cancela.
- **Puntos rojos (esquinas):** están sobre la superficie. Arrástralos para reposicionar.
- **Puntos amarillos (atractores):** curvan los bordes sin tocar la superficie.
- Mantén **M** al hacer clic en cualquier punto para mover toda la superficie.

### Libre

Polígono de forma libre con cualquier número de vértices.

- Clic en **+ Libre** y luego un clic en el lienzo por cada vértice.
- Cierra la forma con **doble clic**, o con **clic en el primer vértice** (se pone verde al
  acercarte).
- **M** + clic mueve la forma entera. Mínimo 3 vértices; ESC cancela.

## Fuentes de textura

![Rejilla de calibración en dos superficies y una tercera ya con Hydra](/assets/img/minimapper-calibracion.jpg)

Cada superficie elige su fuente en el menú junto a su nombre:

- **Rejilla:** la fuente de toda superficie nueva. Se deforma igual que se deformará el
  contenido, así que sirve para alinear la superficie con el objeto antes de ponerle otra cosa.
  Las líneas marcadas coinciden con la teselación, el círculo hace visible la curvatura y la
  marca ámbar de la esquina superior izquierda dice si quedó rotada o volteada.
- **Hydra:** cada superficie tiene su propio código y su propio output (o0–o3), que aparece en
  el nombre (`Quad 0 — o0`). Ejecuta con ▶ o **CTRL + Enter**; ■ lo detiene. Con más de cuatro
  superficies Hydra, algunas comparten output y por lo tanto código.
- **Video** e **Imagen:** un archivo de tu computadora (**Archivo**) o un enlace. El campo de
  enlace entiende lo que da el botón de compartir de Giphy, Dropbox y `nube.ocelotl.cc`, y avisa
  cuando un enlace no puede servir (YouTube, Vimeo, Instagram, Tenor). El video tiene que ser
  H.264/MP4.
- **Cámara:** la webcam (pide permiso).
- **Pantalla:** otra pestaña, ventana o aplicación, con el botón que aparece al elegirla. Es la
  forma de proyectar un video de YouTube. Se corta desde la barra del navegador.
- **Carrusel:** varias imágenes que avanzan con un aplauso. El botón **mic** de la fila
  enciende el micrófono y la sensibilidad.
- **Código p5:** un sketch de p5.js pegado tal cual sale del editor de p5 (`function setup()`,
  `function draw()`). Corre aparte y se usa como textura. `mouseX` no llega: para eso están las
  lecturas de interacción (`sensor.x`, `sensor.mano_x`).

Debajo de la fuente, cada superficie tiene **nivel**, **saturación** y **tinte**, y **parte**:
qué mitad de la textura muestra (completa, izquierda o derecha), para partir una imagen entre dos
superficies.

Los archivos de tu computadora (video, imagen, carrusel) no sobreviven a una recarga y hay que
volver a cargarlos. Los enlaces, el código y la geometría sí.

## Fuera de MiniMapper: tus archivos en Hydra

`fuentes.js` lleva dos cosas de MiniMapper al editor de Hydra: tus propias imágenes y videos, y
los enlaces de Giphy.

```js
await loadScript('https://cdn.jsdelivr.net/gh/EmilioOcelotl/minimapper@v0.1.0/fuentes.js')
s0.initImage('foto.jpg')
s1.initVideo('https://giphy.com/gifs/cat-dancing-3o7aD2saalBwwftBIY')
src(s0).modulate(src(s1), .1).out()
```

Arrastra las imágenes o videos sobre la página y úsalos por su nombre. Se quedan en el navegador
aunque recargues, pero un enlace compartido de Hydra lleva el código, no los archivos. `files()`
lista lo guardado y `forget('foto.jpg')` lo borra.

Un collage: tres GIFs de gatos sobre una imagen tuya. En cada `layer`, `mask(shape(4, .9, .01))`
recorta un rectángulo, `scale` da el tamaño (el segundo número corrige lo ancho, porque Hydra
estira cada fuente a la forma del lienzo), `rotate` la inclinación y `scrollX`/`scrollY` el lugar.

```js
await loadScript('https://cdn.jsdelivr.net/gh/EmilioOcelotl/minimapper@v0.1.0/fuentes.js')
s0.initImage('foto.jpg')
s1.initVideo('https://giphy.com/gifs/cat-friend-deltarune-Zu2IOj2zuMttTR1xLL')
s2.initVideo('https://giphy.com/gifs/animals-pets-funny-HUZg0XriVSvtNGdd2h')
s3.initVideo('https://giphy.com/gifs/cat-funny-WXB88TeARFVvi')

src(s0)
  .layer(src(s1).mask(shape(4, .9, .01)).scale(.5, .56).rotate(.08).scrollX(.25).scrollY(.15))
  .layer(src(s2).mask(shape(4, .9, .01)).scale(.4, .56).rotate(-.06).scrollX(-.25).scrollY(.2))
  .layer(src(s3).mask(shape(4, .9, .01)).scale(.55, .45).rotate(.04).scrollY(-.18))
  .out()
```

Sin `foto.jpg` en el navegador el fondo queda negro y los gatos se ven igual. Hydra tiene cuatro
fuentes, así que el collage es de cuatro piezas; en MiniMapper cada pieza es una superficie y no
hay ese límite.

## Escenas

En **escenas** cada miniatura es una composición distinta, con su duración en segundos. **+**
duplica la actual. ▶ reproduce una vez, ⟳ en bucle y ⇄ al azar, con un fundido entre escenas.
ESC detiene la reproducción.

## Presentar

**Presentar** abre la salida en otra ventana: sólo la imagen, sin panel, sin puntos y sin
cursor. Llévala al proyector y dale **doble clic** para pantalla completa. La salida sigue lo que
haces en el editor, también mientras arrastras un punto: en el muro aparece una marca sobre ese
punto, para saber dónde cae aunque haya video encima.

Con la salida abierta, el editor dibuja el lienzo a la escala del proyector, con un marco ámbar:
lo de adentro es lo que se proyecta. Debajo de Presentar se ve el tamaño de la salida, en ámbar si
no coincide con el que se esperaba.

Calibra después de entrar a pantalla completa: los puntos son pixeles de la ventana que proyecta.

## Dos proyectores

En la pestaña **salidas**, **2 salidas** reparte un lienzo continuo entre dos proyectores, A a
la izquierda y B a la derecha, cada uno a 1280×800 o 1920×1080. Presentar se vuelve dos botones,
uno por ventana.

- Para una imagen que cruce la costura, pon una superficie en cada región con la misma fuente y
  **parte** en mitad izquierda y mitad derecha. Con la rejilla se ve si empalma.
- Cada salida tiene su propio **brillo, contraste, saturación, tono y temperatura**, para igualar
  dos lámparas distintas. Los patrones de prueba (blanco, gris 50%, barras) se ven en el
  proyector con la corrección aplicada: pon el gris en las dos y mueve la que se vea distinta.
- Las dos ventanas comparten el reloj de Hydra. El feedback (`src(o0)`), `Math.random()` y un
  contador que suma por cuadro no se comparten: con dos proyectores, escribe el tiempo con
  `time` (`() => time * 0.6` en vez de `() => c += 0.01`).

## Interacción

La pestaña **interacción** enciende fuentes que producen lecturas de 0 a 1. Nada se graba y nada
sale de la computadora.

| Botón | Lecturas |
|---|---|
| **mouse** | `x`, `y`: un punto que arrastras en un recuadro del panel |
| **cámara** | `cercania`, `cerca` (pasa del umbral), `cara_x`, `movimiento` |
| **manos** | `mano`, `mano_x`, `mano_y`, y `mano2`, `mano2_x`, `mano2_y` |
| **silueta** | `presencia`, `silueta_x`, y la máscara de la persona como imagen |
| **mic** | `volumen` |

Las lecturas se usan en tres lugares:

- **En una superficie:** su selector **señal** mueve el nivel, la saturación o el tinte, con
  **subida** y **bajada** en segundos. Un video con señal puede correr sólo mientras alguien
  está cerca y volver al principio cuando se va.
- **En el código de Hydra o p5:** `sensor.cercania`, `sensor.mano_x`, etc. `rampa('cerca', 3)`
  da la misma lectura suavizada, 3 s para subir y para bajar (`rampa('cerca', 0.5, 4)` sube en
  medio segundo y baja en cuatro). La silueta entra a Hydra con `s0.init({ src: silueta })`.
  Todo tiene también su nombre en inglés: `sensor.proximity`, `sensor.hand_x`,
  `follow('near', 3)`, `s0.init({ src: silhouette })`. Los dos sirven en el mismo código.
- **En la sección escena por señal:** pasa a la siguiente escena cuando una lectura cruza un
  umbral.

En **sonido**, **+ Pista** agrega un audio (archivo o enlace) que suena desde el editor. Con una
señal, la lectura decide su volumen o su velocidad.

La cámara, las manos y la silueta usan [MediaPipe](https://ai.google.dev/edge/mediapipe), que se
baja la primera vez que enciendes cada una. El editor tiene que quedar a la vista: minimizado, el
navegador lo frena y deja de mandar lecturas.

## Guardar y cargar sesión

- **↓ Guardar sesión:** descarga un `.json` con todas las escenas, superficies, código, enlaces
  y las imágenes cargadas en la escena que está en pantalla.
- **↑ Cargar sesión:** abre una sesión guardada y **reemplaza** lo que hay en pantalla. Videos,
  carrusel y cámara se vuelven a cargar a mano.

Todo se guarda solo en el navegador mientras trabajas, también la configuración de salidas.

## Atajos

| Acción | Atajo |
|---|---|
| Entrar / salir del modo edición | **CTRL + SHIFT + H** o clic en ✦ |
| Ejecutar el código de una superficie | **CTRL + Enter** |
| Deshacer un movimiento de punto o un cambio de color | **CTRL + Z** |
| Mover toda la superficie | **M** + clic y arrastra cualquier punto |
| Cancelar el dibujo / detener la reproducción / silenciar Hydra | **ESC** |
| Pantalla completa en la salida | doble clic |

## Créditos

MiniMapper se hizo con los grupos de dos laboratorios de [CENTRO](https://centro.edu.mx/).

Usa:

- [Hydra](https://hydra.ojack.xyz/), de Olivia Jack
- [p5.js](https://p5js.org/), de la Processing Foundation
- [MediaPipe](https://ai.google.dev/edge/mediapipe), de Google

Proyecto asistido con Claude Code.

## Licencia

El código va con licencia [GNU AGPL 3.0 o posterior](LICENSE): puedes usarlo, estudiarlo,
modificarlo y compartirlo, y lo que hagas a partir de él tiene que seguir abierto con la misma
licencia, también si lo ofreces como página web. La documentación y las imágenes de `assets/`
van con [CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt): con crédito, y lo que se adapte, con la
misma licencia. El detalle por archivo está en `REUSE.toml`.

Hydra (AGPL-3.0), p5.js (LGPL-2.1) y MediaPipe (Apache-2.0) se cargan desde CDN, conservan sus
propias licencias y no se incluyen en este repositorio.
