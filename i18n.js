// --- TEXTOS DE LA INTERFAZ ---
// Todo lo que la interfaz dice, en un solo lugar: una clave y su texto en cada idioma.
// Sin build: se carga como script normal antes de sketch.js.
//
//   tr('clave')                 → el texto en el idioma activo
//   tr('clave', { n: 2 })       → con {n} reemplazado
//   data-i18n="clave"           → en el HTML, el contenido del elemento (admite <strong>, <code>)
//   data-i18n-title="clave"     → en el HTML, el title
//
// Se llama tr() y no t() porque el código de Hydra corre en el ámbito global, y una variable
// `t` en el código de alguien pisaría la función.
//
// Si falta el texto en un idioma se usa el español; si falta la clave, se muestra la clave,
// para que se note. Lo que se guarda en la sesión (nombres de lecturas, `destino`, `mueve`)
// no pasa por aquí: sólo cambia lo que se lee.

const TEXTOS = {
  // Página
  'modo.title':            { es: 'Modo edición / presentación', en: 'Edit / perform mode' },
  'hint':                  { es: '← Clic aquí para iniciar', en: '← Click here to start' },
  'info.title':            { es: 'Instrucciones', en: 'Instructions' },
  'cerrar':                { es: 'Cerrar', en: 'Close' },

  // Bienvenida
  'bienvenida.lead':       { es: 'MiniMapper es una herramienta de videomapping que corre directo en el navegador. Es libre y de código abierto.', en: 'MiniMapper is a projection mapping tool that runs directly in the browser. It is free and open-source.' },
  'ejemplos.titulo':       { es: 'Empieza con un ejemplo', en: 'Start with an example' },
  'ejemplos.01':           { es: 'Calibrar', en: 'Calibrate' },
  'ejemplos.02':           { es: 'Fuentes', en: 'Sources' },
  'ejemplos.03':           { es: 'Textura', en: 'Texture' },
  'ejemplos.04':           { es: 'Dos proyectores', en: 'Two projectors' },
  'ejemplos.05':           { es: 'Reaccionar', en: 'React' },
  'ejemplos.paso':         { es: 'paso', en: 'step' },
  'ejemplos.pasos':        { es: 'pasos', en: 'steps' },
  'ejemplos.diagrama':     { es: 'Los nueve pasos', en: 'The nine steps' },
  'ejemplos.reemplazar':   { es: 'El ejemplo reemplaza lo que hay en pantalla. ¿Seguir? (Guardar sesión lo conserva en un archivo)', en: 'The example replaces what is on screen. Go on? (Save session keeps it in a file)' },
  'ejemplos.error':        { es: 'No se pudo abrir el ejemplo. Abierta desde un archivo (file://), la página no los alcanza: sírvela o usa minimapper.ocelotl.cc.', en: 'The example could not be opened. Opened from a file (file://), the page cannot reach them: serve it or use minimapper.ocelotl.cc.' },
  'bienvenida.hydra':      { es: 'Funciones de Hydra', en: 'Hydra functions' },
  'bienvenida.codigo':     { es: 'Código y notas', en: 'Code and notes' },
  'bienvenida.ayuda':      { es: 'Instrucciones', en: 'Instructions' },
  'ayuda.quads':           { es: '<strong>Quads</strong> + Quad y arrastra en el lienzo. + Libre coloca vértices con clic y cierra con doble clic. ESC cancela', en: '<strong>Quads</strong> + Quad and drag on the canvas. + Freeform places a vertex with each click and closes with a double click. ESC cancels' },
  'ayuda.mapear':          { es: '<strong>Mapear</strong> arrastra los puntos. Las esquinas (rojo) van sobre la superficie; los intermedios (amarillo) curvan los bordes. m + clic mueve la superficie entera', en: '<strong>Map</strong> drag the points. The corners (red) go on the surface; the handles (yellow) bend the edges. m + click moves the whole surface' },
  'ayuda.rejilla':         { es: '<strong>Rejilla</strong> Al inicio, las superficies son rejillas. Coincide los bordes de la textura con las superficies físicas. Una vez calibrada, cambia la fuente.', en: '<strong>Grid</strong> Surfaces start out as grids. Line up the edges of the texture with the physical surfaces. Once calibrated, change the source.' },
  'ayuda.fuente':          { es: '<strong>Fuente</strong> Rejilla, Hydra, Video, Imagen, Cámara, Pantalla, Carrusel o p5. Cada superficie con Hydra o p5 tiene su editor y su salida (o0–o3): CTRL+Enter o ▶ para ejecutar', en: '<strong>Source</strong> Grid, Hydra, Video, Image, Camera, Screen Grab, Carousel or p5. Each Hydra or p5 surface has its own editor and its own output (o0–o3): CTRL+Enter or ▶ to run' },
  'ayuda.pantalla':        { es: '<strong>Pantalla</strong> proyecta otra pestaña o aplicación, por ejemplo YouTube. Hay que volver a elegirla al recargar', en: '<strong>Screen Grab</strong> projects another tab or application, YouTube for example. You have to choose it again after reloading' },
  'ayuda.presentar':       { es: '<strong>Presentar</strong> abre la salida en otra ventana. Llévala al proyector y dale doble clic para pantalla completa. El modo editor y el modo presentador muestran lo mismo.', en: '<strong>Open output</strong> puts the output in another window. Take it to the projector and double-click it for full screen. Edit mode and perform mode show the same thing.' },
  'ayuda.interaccion':     { es: '<strong>Interacción</strong> mouse, cámara, manos, silueta y mic dan lecturas de 0 a 1. Elígelas como señal de una superficie o de una pista de sonido, o léelas en Hydra con <code>sensor.cercania</code> o <code>rampa(\'cercania\', 2)</code>', en: '<strong>Interaction</strong> mouse, camera, hands, silhouette and mic give readings from 0 to 1. Pick them as the signal of a surface or a sound track, or read them in Hydra with <code>sensor.proximity</code> or <code>follow(\'proximity\', 2)</code>' },
  'ayuda.atajos':          { es: '<strong>Atajos</strong> CTRL + SHIFT + H muestra u oculta el panel · ESC silencia o cancela · CTRL + Z deshace', en: '<strong>Shortcuts</strong> CTRL + SHIFT + H shows or hides the panel · ESC mutes or cancels · CTRL + Z undoes' },
  'ayuda.guardar':         { es: '<strong>Guardar</strong> todo se guarda solo en este navegador; los videos y archivos locales se vuelven a cargar al abrir. "Guardar sesión" descarga un <code>.json</code> para llevarlo a otra computadora; "Cargar sesión" lo abre y <em>reemplaza</em> lo que hay', en: '<strong>Save</strong> everything is saved on its own in this browser; videos and local files have to be loaded again when you open it. "Save session" downloads a <code>.json</code> to take to another computer; "Load session" opens it and <em>replaces</em> what is there' },
  'bienvenida.navegador':  { es: 'Funciona mejor en Chrome.', en: 'Works best in Chrome.' },
  'idioma':                { es: 'Idioma', en: 'Language' },
  'bienvenida.comenzar':   { es: 'Comenzar →', en: 'Start →' },

  // Contexto gráfico perdido
  'glcrash.titulo':        { es: 'Se perdió el contexto gráfico', en: 'The graphics context was lost' },
  'glcrash.que':           { es: 'El navegador liberó la tarjeta de video y el render se detuvo. Suele pasar <strong>al conectar o desconectar un proyector</strong>, o cuando el sistema cambia de GPU.', en: 'The browser released the graphics card and rendering stopped. It usually happens <strong>when a projector is connected or disconnected</strong>, or when the system switches GPUs.' },
  'glcrash.guardado':      { es: 'Tu trabajo está guardado: al recargar vuelven las superficies y el código de Hydra.', en: 'Your work is saved: reloading brings back the surfaces and the Hydra code.' },
  'glcrash.evitar':        { es: 'Para evitarlo: conecta el proyector <em>antes</em> de abrir el navegador y no cambies la configuración de pantallas con MiniMapper abierto.', en: 'To avoid it: connect the projector <em>before</em> opening the browser and don\'t change the display settings while MiniMapper is open.' },
  'glcrash.recargar':      { es: 'Recargar →', en: 'Reload →' },

  // Panel
  'panel.colapsar':        { es: 'Colapsar panel', en: 'Collapse panel' },
  'presentar':             { es: 'Presentar', en: 'Open output' },
  'presentar.title':       { es: 'Abre la salida en otra ventana: llévala al proyector y dale doble clic para pantalla completa. Sigue lo que hagas aquí.', en: 'Opens the output in another window: take it to the projector and double-click it for full screen. It follows what you do here.' },
  'presentar.title.dos':   { es: 'Abre la salida {id} en otra ventana: llévala a su proyector y dale doble clic para pantalla completa. Sigue lo que hagas aquí.', en: 'Opens output {id} in another window: take it to its projector and double-click it for full screen. It follows what you do here.' },
  'pestana.mapear':        { es: 'mapear', en: 'map' },
  'pestana.interaccion':   { es: 'interacción', en: 'interaction' },
  'pestana.interaccion.title': { es: 'Mouse y cámara como lecturas para las superficies y para Hydra', en: 'Mouse and camera as readings for the surfaces and for Hydra' },
  'pestana.salidas':       { es: 'salidas', en: 'outputs' },
  'pestana.salidas.title': { es: 'Uno o dos proyectores y la resolución de cada uno', en: 'One or two projectors and the resolution of each' },

  // Estado de la salida (debajo de Presentar)
  'salida.cerrada':        { es: 'salida cerrada', en: 'output closed' },
  'salida.vista':          { es: 'vista a {w}×{h}', en: 'view at {w}×{h}' },
  'salida.abiertas':       { es: '{n} salidas abiertas', en: '{n} outputs open' },
  'salida.abierta':        { es: 'salida abierta · {w}×{h}', en: 'output open · {w}×{h}' },
  'salida.vista.title':    { es: 'En modo edición, el lienzo se dibuja a la escala de la salida: lo que queda dentro del marco ámbar es lo que se proyecta.', en: 'In edit mode, the canvas is drawn at the output\'s scale: what\'s inside the amber frame is what gets projected.' },
  'salida.region.cerrada': { es: 'cerrada', en: 'closed' },
  'salida.region.abierta': { es: 'abierta', en: 'open' },
  'salida.region.escala':  { es: 'su pantalla es {w}×{h}: se escala', en: 'its display is {w}×{h}: scaled' },
  'salida.regiones.title': { es: 'En modo edición se ve el lienzo entero: cada marco ámbar es lo que proyecta una salida.', en: 'In edit mode you see the whole canvas: each amber frame is what one output projects.' },

  // Superficies
  'superficies':           { es: 'superficies', en: 'surfaces' },
  'quad.nuevo':            { es: '+ Quad', en: '+ Quad' },
  'libre.nuevo':           { es: '+ Libre', en: '+ Freeform' },
  'quad.nombre':           { es: 'Quad', en: 'Quad' },
  'libre.nombre':          { es: 'Libre', en: 'Freeform' },
  'fuente.grid':           { es: 'Rejilla', en: 'Grid' },
  'fuente.hydra':          { es: 'Hydra', en: 'Hydra' },
  'fuente.video':          { es: 'Video', en: 'Video' },
  'fuente.image':          { es: 'Imagen', en: 'Image' },
  'fuente.camera':         { es: 'Cámara', en: 'Camera' },
  'fuente.pantalla':       { es: 'Pantalla', en: 'Screen Grab' },
  'fuente.carousel':       { es: 'Carrusel', en: 'Carousel' },
  'fuente.p5':             { es: 'Código p5', en: 'p5 code' },
  'archivo':               { es: 'Archivo', en: 'File' },
  'pantalla.elegir':       { es: 'Elegir', en: 'Choose' },
  'enlace.pegar':          { es: 'pega el enlace', en: 'paste the link' },
  'enlace.url':            { es: 'URL', en: 'URL' },
  'p5.arrancar':           { es: 'Arrancar el sketch de nuevo (CTRL+Enter)', en: 'Restart the sketch (CTRL+Enter)' },
  'p5.detener':            { es: 'Detener el sketch', en: 'Stop the sketch' },
  'p5.linea':              { es: 'línea {n}', en: 'line {n}' },
  'carrusel.imagen':       { es: '+ imagen', en: '+ image' },
  'carrusel.mic.title':    { es: 'Activar/desactivar detección de aplauso', en: 'Turn clap detection on/off' },
  'carrusel.sensibilidad': { es: 'sensibilidad', en: 'sensitivity' },

  // Color, parte y señal de un quad
  'parte':                 { es: 'parte', en: 'part' },
  'parte.title':           { es: 'Qué parte de la fuente muestra esta superficie. Con dos proyectores: un quad en cada uno, con su mitad de la misma textura', en: 'Which part of the source this surface shows. With two projectors: one quad on each, with its half of the same texture' },
  'parte.completa':        { es: 'completa', en: 'full' },
  'parte.izquierda':       { es: 'mitad izquierda', en: 'left half' },
  'parte.derecha':         { es: 'mitad derecha', en: 'right half' },
  'color.nivel':           { es: 'nivel', en: 'level' },
  'color.saturacion':      { es: 'saturación', en: 'saturation' },
  'color.tinte':           { es: 'tinte', en: 'tint' },
  'neutro.title':          { es: 'Volver a los valores neutros', en: 'Back to neutral values' },
  'senal':                 { es: 'señal', en: 'signal' },
  'senal.manual':          { es: 'manual', en: 'manual' },
  'senal.aplicado':        { es: 'valor aplicado', en: 'applied value' },
  'destino':               { es: 'destino', en: 'target' },
  'invertir':              { es: 'invertir', en: 'invert' },
  'si':                    { es: 'sí', en: 'yes' },
  'no':                    { es: 'no', en: 'no' },
  'reproduce':             { es: 'reproduce', en: 'plays' },
  'reproduce.title':       { es: 'Sí: el video corre sólo con la señal arriba, y al apagarse se detiene y vuelve al principio. No: corre siempre', en: 'Yes: the video plays only while the signal is up, and when it goes off it stops and goes back to the start. No: it always plays' },
  'reproduce.senal':       { es: 'con señal', en: 'with signal' },
  'reproduce.siempre':     { es: 'siempre', en: 'always' },
  'rampa.subida':          { es: 'subida', en: 'rise' },
  'rampa.bajada':          { es: 'bajada', en: 'fall' },
  'rampa.subida.title':    { es: 'Segundos para ir de 0 a 1 cuando la lectura sube', en: 'Seconds to go from 0 to 1 when the reading rises' },
  'rampa.bajada.title':    { es: 'Segundos para volver cuando la lectura baja', en: 'Seconds to go back when the reading falls' },
  'rampa.golpe':           { es: '. 0 = de golpe', en: '. 0 = instant' },

  // Escenas y reproducción
  'escenas':               { es: 'escenas', en: 'scenes' },
  'escena.nueva':          { es: 'nueva escena', en: 'new scene' },
  'escena.eliminar':       { es: 'eliminar escena', en: 'delete scene' },
  'escena.segundos':       { es: 's', en: 's' },
  'reproducir.una':        { es: 'reproducir una vez', en: 'play once' },
  'reproducir.loop':       { es: 'loop', en: 'loop' },
  'reproducir.azar':       { es: 'aleatoria', en: 'random' },
  'escenas.borrar':        { es: 'Borrar las demás escenas', en: 'Delete the other scenes' },
  'escenas.borrar.title':  { es: 'Deja sólo la escena actual y elimina las demás', en: 'Keeps only the current scene and deletes the rest' },
  'escenas.borrar.confirmar': { es: '¿Eliminar todas las escenas?', en: 'Delete all the scenes?' },

  // Interacción: fuentes
  'equipos':               { es: 'equipos', en: 'teams' },
  'fuentes':               { es: 'fuentes', en: 'sources' },
  'fuente.mouse':          { es: 'mouse', en: 'mouse' },
  'fuente.mouse.title':    { es: 'Un recuadro: arrastra dentro y publica x e y, de 0 a 1. Elígelas como señal de un quad o léelas en Hydra con sensor.x', en: 'A box: drag inside it and it publishes x and y, from 0 to 1. Pick them as the signal of a quad or read them in Hydra with sensor.x' },
  'fuente.camara':         { es: 'cámara', en: 'camera' },
  'fuente.camara.title':   { es: 'Detecta la cara más grande y publica cercania, cerca, cara_x y movimiento. Nada se graba ni sale de esta computadora', en: 'Detects the largest face and publishes proximity, near, face_x and motion. Nothing is recorded and nothing leaves this computer' },
  'fuente.manos':          { es: 'manos', en: 'hands' },
  'fuente.manos.title':    { es: 'Con la misma cámara, busca hasta dos manos y publica mano, mano_x, mano_y (y mano2…), de 0 a 1. La imagen de la cámara no se proyecta', en: 'With the same camera, looks for up to two hands and publishes hand, hand_x, hand_y (and hand2…), from 0 to 1. The camera image is not projected' },
  'fuente.silueta':        { es: 'silueta', en: 'silhouette' },
  'fuente.silueta.title':  { es: 'Con la misma cámara, separa a la persona del fondo. Publica presencia y silueta_x, y la máscara se lee en Hydra con s0.init({ src: silueta })', en: 'With the same camera, separates the person from the background. Publishes presence and silhouette_x, and the mask is read in Hydra with s0.init({ src: silhouette })' },
  'fuente.mic':            { es: 'mic', en: 'mic' },
  'fuente.mic.title':      { es: 'El micrófono publica volumen, de 0 a 1. Es el mismo que avanza el carrusel con el aplauso', en: 'The microphone publishes volume, from 0 to 1. It\'s the same one that advances the carousel with a clap' },
  'camara.vista':          { es: 'Lo que ve la cámara', en: 'What the camera sees' },
  'umbral':                { es: 'umbral', en: 'threshold' },
  'umbral.title':          { es: 'La cercanía a partir de la cual cerca vale 1. Se recuerda en esta computadora', en: 'The proximity at which near becomes 1. Remembered on this computer' },
  'ganancia':              { es: 'ganancia', en: 'gain' },
  'ganancia.title':        { es: 'Cuánto hay que hacer ruido para llegar a 1', en: 'How much noise it takes to reach 1' },
  'senal.estado.title':    { es: 'Las lecturas que llegan: elígelas como señal de un quad o de una pista, o léelas en Hydra con sensor.nombre o rampa(\'nombre\', segundos)', en: 'The readings coming in: pick them as the signal of a quad or a track, or read them in Hydra with sensor.name or follow(\'name\', seconds)' },
  'senal.estado.vivo':     { es: 'señal · {lecturas}', en: 'signal · {lecturas}' },
  'senal.estado.ninguna':  { es: 'señal · ninguna', en: 'signal · none' },
  'senal.estado.apagado':  { es: 'señal · enciende el mouse, la cámara o el mic', en: 'signal · turn on the mouse, the camera or the mic' },

  // Interacción: avisos de la cámara, manos y silueta
  'aviso.caras.cargando':  { es: 'cargando el detector de caras…', en: 'loading the face detector…' },
  'aviso.detector.cargando': { es: 'cargando el detector… la primera vez tarda unos segundos', en: 'loading the detector… the first time takes a few seconds' },
  'aviso.camara.permiso':  { es: 'esperando el permiso de la cámara…', en: 'waiting for camera permission…' },
  'aviso.camara.negada':   { es: 'sin permiso para la cámara (sirve la página por http://localhost o https://)', en: 'no camera permission (serve the page over http://localhost or https://)' },
  'aviso.no.se.pudo':      { es: 'no se pudo: {error}', en: 'failed: {error}' },
  'aviso.delegado':        { es: '{fuente} · en la {delegado}: la GPU iba más lenta', en: '{fuente} · on the {delegado}: the GPU was slower' },
  'aviso.manos.cargando':  { es: 'cargando el modelo de manos…', en: 'loading the hand model…' },
  'aviso.silueta.cargando': { es: 'cargando el modelo de silueta…', en: 'loading the silhouette model…' },
  'aviso.en.gpu':          { es: '{fuente} · en la GPU', en: '{fuente} · on the GPU' },
  'aviso.en.cpu':          { es: '{fuente} · en la CPU', en: '{fuente} · on the CPU' },
  'aviso.modelo.red':      { es: 'no se pudo bajar el modelo. Hace falta internet la primera vez; después queda guardado en el navegador', en: 'couldn\'t download the model. It needs internet the first time; after that it stays saved in the browser' },

  // Escena por señal
  'escena.senal':          { es: 'escena por señal', en: 'scene by signal' },
  'escena.senal.ninguna':  { es: 'ninguna', en: 'none' },
  'escena.senal.nota':     { es: 'Cuando {senal} pasa del umbral, va a la siguiente escena. Espera {s} s antes de poder cambiar otra vez.', en: 'When {senal} crosses the threshold, it goes to the next scene. It waits {s} s before it can change again.' },
  'escena.senal.vacia':    { es: 'Una lectura que pasa un umbral cambia de escena. Hacen falta dos escenas o más.', en: 'A reading that crosses a threshold changes the scene. You need two or more scenes.' },

  // Sonido: pistas
  'sonido':                { es: 'sonido', en: 'sound' },
  'pista.nueva':           { es: 'Pista', en: 'Track' },
  'pista.nueva.title':     { es: 'Un archivo de audio o un enlace. Suena desde esta ventana, no desde la salida', en: 'An audio file or a link. It plays from this window, not from the output' },
  'pista.parar':           { es: 'Parar y volver al principio', en: 'Stop and go back to the start' },
  'pista.sonar':           { es: 'Sonar', en: 'Play' },
  'pista.enlace':          { es: 'o pega el enlace', en: 'or paste the link' },
  'pista.volumen':         { es: 'volumen', en: 'volume' },
  'pista.volumen.fijo':    { es: 'El volumen fijo: la lectura mueve la velocidad', en: 'Fixed volume: the reading moves the speed' },
  'pista.volumen.maximo':  { es: 'El máximo: con señal, la lectura decide cuánto de este volumen suena', en: 'The maximum: with a signal, the reading decides how much of this volume plays' },
  'pista.siempre':         { es: 'siempre', en: 'always' },
  'pista.ahora':           { es: 'lo que suena ahora', en: 'what\'s playing now' },
  'pista.mueve':           { es: 'mueve', en: 'moves' },
  'pista.mueve.title':     { es: 'Qué sigue a la lectura: el volumen, o la velocidad (y con ella el tono) con el volumen fijo', en: 'What follows the reading: the volume, or the speed (and with it the pitch) with the volume fixed' },
  'pista.mueve.volumen':   { es: 'volumen', en: 'volume' },
  'pista.mueve.velocidad': { es: 'velocidad', en: 'speed' },
  'pista.lenta':           { es: 'lenta', en: 'slow' },
  'pista.rapida':          { es: 'rápida', en: 'fast' },
  'pista.lenta.title':     { es: 'La velocidad con la lectura en 0. 1 = normal', en: 'The speed with the reading at 0. 1 = normal' },
  'pista.rapida.title':    { es: 'La velocidad con la lectura en 1. 1 = normal', en: 'The speed with the reading at 1. 1 = normal' },
  'pista.subida.velocidad': { es: 'Segundos para ir de lenta a rápida', en: 'Seconds to go from slow to fast' },
  'pista.bajada.velocidad': { es: 'Segundos para volver a lenta', en: 'Seconds to go back to slow' },
  'pista.subida.volumen':  { es: 'Segundos para subir del silencio al volumen', en: 'Seconds to rise from silence to the volume' },
  'pista.bajada.volumen':  { es: 'Segundos para volver al silencio', en: 'Seconds to go back to silence' },
  'pista.bucle':           { es: 'bucle', en: 'loop' },
  'pista.bucle.title':     { es: 'Al terminar vuelve a empezar', en: 'Starts over when it ends' },
  'pista.vacia':           { es: 'Un archivo de audio o un enlace. Con una señal, el volumen o la velocidad siguen a la lectura; sin ella, suena siempre. Suena desde esta ventana: conecta aquí las bocinas.', en: 'An audio file or a link. With a signal, the volume or the speed follows the reading; without one, it always plays. It plays from this window: connect the speakers here.' },
  'pista.error.abrir':     { es: 'No se pudo abrir el audio. Revisa el enlace o usa Archivo.', en: 'Couldn\'t open the audio. Check the link or use File.' },
  'pista.error.local':     { es: 'Vuelve a cargar {nombre} con Archivo: un archivo local no se guarda.', en: 'Load {nombre} again with File: a local file isn\'t saved.' },
  'pista.error.vacia':     { es: 'Primero carga un archivo o pega un enlace.', en: 'First load a file or paste a link.' },
  'pista.error.sonar':     { es: 'El navegador no la dejó sonar: {error}', en: 'The browser wouldn\'t let it play: {error}' },

  // Equipos (las tarjetas vienen de equipos.js y no se traducen aquí)
  'equipo.elegir':         { es: 'elige tu equipo', en: 'choose your team' },
  'equipo.quitar.title':   { es: 'Quitar esta sección. Vuelve con ?equipos={grupo}', en: 'Remove this section. It comes back with ?equipos={grupo}' },
  'equipo.encender':       { es: 'encender', en: 'turn on' },
  'equipo.encender.title': { es: 'Enciende las fuentes que usa este proyecto', en: 'Turns on the sources this project uses' },
  'equipo.sin':            { es: 'sin interacción', en: 'no interaction' },

  // Salidas: proyectores
  'proyectores':           { es: 'proyectores', en: 'projectors' },
  'montaje.una':           { es: '1 salida', en: '1 output' },
  'montaje.dos':           { es: '2 salidas', en: '2 outputs' },
  'montaje.dos.title':     { es: 'Un lienzo continuo en dos proyectores, lado a lado: A a la izquierda, B a la derecha', en: 'One continuous canvas on two projectors, side by side: A on the left, B on the right' },
  'montaje.nota.dos':      { es: 'Con dos salidas, el lienzo es el de los dos proyectores juntos, y cada uno muestra su parte. Presentar abre A y B por separado: lleva cada ventana a su proyector y dale doble clic. Lo que ya estaba queda en el centro, sobre la costura.', en: 'With two outputs, the canvas is both projectors together, and each one shows its part. Open output A and B separately: take each window to its projector and double-click it. Whatever was already there stays in the middle, on the seam.' },
  'montaje.nota.res':      { es: 'La resolución es la del proyector. Si la pantalla de una salida no coincide, su línea de arriba se pone en ámbar: la imagen se escala.', en: 'The resolution is the projector\'s. If an output\'s display doesn\'t match, its line above turns amber: the image gets scaled.' },
  'montaje.nota.color':    { es: 'Para igualar dos proyectores: pon el gris en las dos salidas y mueve la que se vea distinta hasta que no se note la costura. La temperatura corrige una lámpara más amarilla o más azul.', en: 'To match two projectors: put the gray on both outputs and adjust the one that looks different until the seam disappears. Temperature corrects a lamp that is more yellow or more blue.' },
  'montaje.salida':        { es: 'salida', en: 'output' },
  'montaje.ventana':       { es: 'ventana (como siempre)', en: 'fit window' },
  'montaje.hydra.title':   { es: 'La textura de Hydra con dos salidas: alta da más detalle por proyector; normal pesa menos (para una máquina lenta o Firefox)', en: 'The Hydra texture with two outputs: high gives more detail per projector; normal is lighter (for a slow machine or Firefox)' },
  'montaje.hydra.alta':    { es: 'alta', en: 'high' },
  'montaje.hydra.normal':  { es: 'normal', en: 'normal' },

  // Salidas: color por ventana y patrones
  'correccion.color':      { es: 'color', en: 'color' },
  'patron':                { es: 'patrón', en: 'pattern' },
  'patron.title':          { es: 'Un patrón en la salida para comparar proyectores. No se guarda: se apaga al cerrar el editor', en: 'A pattern on the output for comparing projectors. It isn\'t saved: it turns off when the editor closes' },
  'patron.no':             { es: 'nada', en: 'none' },
  'patron.blanco':         { es: 'blanco', en: 'white' },
  'patron.gris':           { es: 'gris 50%', en: '50% gray' },
  'patron.barras':         { es: 'barras de color', en: 'color bars' },
  'correccion.brillo':     { es: 'brillo', en: 'brightness' },
  'correccion.contraste':  { es: 'contraste', en: 'contrast' },
  'correccion.saturacion': { es: 'saturación', en: 'saturation' },
  'correccion.tono':       { es: 'tono', en: 'hue' },
  'correccion.temperatura': { es: 'temperatura', en: 'temperature' },
  'correccion.temperatura.title': { es: 'Hacia la izquierda, más azul (fría); hacia la derecha, más roja (cálida)', en: 'To the left, bluer (cool); to the right, redder (warm)' },
  'correccion.neutro':     { es: '↺ neutro', en: '↺ neutral' },

  // Sesión
  'sesion.guardar':        { es: 'Guardar sesión', en: 'Save session' },
  'sesion.guardar.title':  { es: 'Descarga un archivo .json con todas las escenas, superficies y código', en: 'Downloads a .json file with all the scenes, surfaces and code' },
  'sesion.cargar':         { es: 'Cargar sesión', en: 'Load session' },
  'sesion.cargar.title':   { es: 'Abre un archivo .json guardado antes y reemplaza el trabajo actual', en: 'Opens a .json file saved earlier and replaces the current work' },
  'sesion.invalida':       { es: 'Archivo de sesión inválido.', en: 'Invalid session file.' },

  // Cámara y micrófono (avisos del navegador)
  'camara.sin.soporte':    { es: 'Tu navegador no soporta acceso a cámara.', en: 'Your browser doesn\'t support camera access.' },
  'camara.no.encontrada':  { es: 'No se encontró ninguna cámara conectada.', en: 'No camera found.' },
  'camara.denegada':       { es: 'Permiso de cámara denegado.', en: 'Camera permission denied.' },
  'camara.en.uso':         { es: 'La cámara está en uso por otra aplicación.', en: 'The camera is being used by another application.' },
  'camara.error':          { es: 'No se pudo acceder a la cámara.', en: 'Couldn\'t access the camera.' },
  'mic.sin.soporte':       { es: 'Tu navegador no soporta acceso al micrófono.', en: 'Your browser doesn\'t support microphone access.' },
  'mic.denegado':          { es: 'Permiso de micrófono denegado.', en: 'Microphone permission denied.' },
  'mic.no.encontrado':     { es: 'No se encontró micrófono.', en: 'No microphone found.' },
  'mic.error':             { es: 'No se pudo acceder al micrófono.', en: 'Couldn\'t access the microphone.' },

  // Pantalla y video (avisos debajo del quad)
  'pantalla.sin.soporte':  { es: 'Este navegador no puede capturar pantalla aquí. Sirve la página con python3 -m http.server en vez de abrir el archivo directo.', en: 'This browser can\'t capture the screen here. Serve the page with python3 -m http.server instead of opening the file directly.' },
  'pantalla.termino':      { es: 'Terminó la compartición. Elige pantalla otra vez para seguir.', en: 'Sharing ended. Choose a screen again to continue.' },
  'pantalla.compartiendo': { es: 'Compartiendo pantalla.', en: 'Sharing screen.' },
  'pantalla.error':        { es: 'No se pudo capturar la pantalla.', en: 'Couldn\'t capture the screen.' },
  'video.h264':            { es: 'El navegador no pudo leer ese video. Tiene que ser H.264/MP4.', en: 'The browser couldn\'t read that video. It has to be H.264/MP4.' },

  // Enlaces (normalizeSourceUrl)
  'enlace.http':           { es: 'El navegador bloquea un archivo http dentro de una página https. Busca la versión https o usa Archivo.', en: 'The browser blocks an http file inside an https page. Look for the https version or use File.' },
  'enlace.giphy':          { es: 'Giphy → archivo {ext}', en: 'Giphy → {ext} file' },
  'enlace.nube':           { es: 'nube → descarga directa', en: 'nube → direct download' },
  'enlace.nube.explorador': { es: 'Ese enlace es del explorador. En la nube usa Compartir y pega el enlace /share/.', en: 'That link is the file browser. In the cloud, use Share and paste the /share/ link.' },
  'enlace.tenor':          { es: 'Tenor no da enlace directo. Usa su botón de descarga y carga el archivo con Archivo.', en: 'Tenor gives no direct link. Use its download button and load the file with File.' },
  'enlace.dropbox':        { es: 'Dropbox → archivo directo', en: 'Dropbox → direct file' },
  'enlace.sin.archivo':    { es: '{sitio} no entrega el archivo. Ponlo en Pantalla y comparte la pestaña, o descarga el video y cárgalo con Archivo.', en: '{sitio} doesn\'t hand out the file. Set it to Screen Grab and share the tab, or download the video and load it with File.' },
  'enlace.drive':          { es: 'Google Drive no sirve el archivo a otra página. Ponlo en Pantalla y comparte la pestaña, o descárgalo y cárgalo con Archivo.', en: 'Google Drive doesn\'t serve the file to other pages. Set it to Screen Grab and share the tab, or download it and load it with File.' },
};

const IDIOMAS = ['es', 'en'];

// ?lang= manda; si no, lo que se eligió antes; si no, el del navegador; si no, español.
function idiomaInicial() {
  const pedido = new URLSearchParams(location.search).get('lang');
  if (IDIOMAS.includes(pedido)) return pedido;
  try {
    const guardado = localStorage.getItem('minimapper_idioma');
    if (IDIOMAS.includes(guardado)) return guardado;
  } catch (e) {}
  const nav = (navigator.language || '').slice(0, 2);
  return IDIOMAS.includes(nav) ? nav : 'es';
}

let idioma = idiomaInicial();

function tr(clave, vars) {
  const entrada = TEXTOS[clave];
  if (!entrada) { console.warn('i18n: falta la clave', clave); return clave; }
  let texto = entrada[idioma] || entrada.es;
  if (vars) texto = texto.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return texto;
}

// Los textos fijos de index.html. Los que pintan las plantillas de sketch.js ya salen en el
// idioma activo, porque llaman tr() al dibujar.
function aplicarIdioma(raiz = document) {
  document.documentElement.lang = idioma;
  raiz.querySelectorAll('[data-i18n]').forEach(el => { el.innerHTML = tr(el.dataset.i18n); });
  raiz.querySelectorAll('[data-i18n-title]').forEach(el => { el.title = tr(el.dataset.i18nTitle); });
  raiz.querySelectorAll('[data-i18n-aria]').forEach(el => { el.setAttribute('aria-label', tr(el.dataset.i18nAria)); });
  raiz.querySelectorAll('[data-idioma]').forEach(el => { el.setAttribute('aria-pressed', el.dataset.idioma === idioma); });
}

aplicarIdioma();
