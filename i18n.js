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
  'modo.title':            { es: 'Modo edición / presentación' },
  'hint':                  { es: '← Clic aquí para iniciar' },
  'info.title':            { es: 'Instrucciones' },
  'cerrar':                { es: 'Cerrar' },

  // Bienvenida
  'bienvenida.lead':       { es: 'Con MiniMapper haces videomapping en el navegador: dibujas superficies, las ajustas sobre un objeto y les pones texturas (sketches de Hydra, videos, imágenes o cámara). Sin instalar nada.' },
  'bienvenida.hydra':      { es: 'Funciones de Hydra' },
  'bienvenida.codigo':     { es: 'Código y notas' },
  'bienvenida.ayuda':      { es: 'Instrucciones' },
  'ayuda.quads':           { es: '<strong>Quads:</strong> + Quad y arrastra en el lienzo. + Libre coloca vértices con clic y cierra con doble clic. ESC cancela' },
  'ayuda.mapear':          { es: '<strong>Mapear:</strong> arrastra los puntos. Las esquinas (rojo) van sobre la superficie; los intermedios (amarillo) curvan los bordes. M + clic mueve la superficie entera' },
  'ayuda.rejilla':         { es: '<strong>Rejilla:</strong> toda superficie nace con una rejilla. Si se ve recta sobre el muro, la textura también lo estará. Después cambia la fuente' },
  'ayuda.fuente':          { es: '<strong>Fuente:</strong> Rejilla, Hydra, Video, Imagen, Cámara, Pantalla o Carrusel. Cada superficie con Hydra tiene su editor y su salida (o0–o3): CTRL+Enter o ▶ para ejecutar' },
  'ayuda.pantalla':        { es: '<strong>Pantalla:</strong> proyecta otra pestaña o aplicación, por ejemplo YouTube. Hay que volver a elegirla al recargar' },
  'ayuda.presentar':       { es: '<strong>Presentar:</strong> abre la salida en otra ventana. Llévala al proyector y dale doble clic para pantalla completa. Sigue lo que hagas en el editor' },
  'ayuda.interaccion':     { es: '<strong>Interacción:</strong> mouse, cámara, manos, silueta y mic dan lecturas de 0 a 1. Elígelas como señal de una superficie o de una pista de sonido, o léelas en Hydra con <code>sensor.cercania</code> o <code>rampa(\'cercania\', 2)</code>' },
  'ayuda.atajos':          { es: '<strong>Atajos:</strong> CTRL + SHIFT + H muestra u oculta el panel · ESC silencia o cancela · CTRL + Z deshace' },
  'ayuda.guardar':         { es: '<strong>Guardar:</strong> todo se guarda solo en este navegador; los videos y archivos locales se vuelven a cargar al abrir. "Guardar sesión" descarga un <code>.json</code> para llevarlo a otra computadora; "Cargar sesión" lo abre y <em>reemplaza</em> lo que hay' },
  'bienvenida.navegador':  { es: 'Funciona mejor en Chrome.' },
  'bienvenida.comenzar':   { es: 'Comenzar →' },

  // Contexto gráfico perdido
  'glcrash.titulo':        { es: 'Se perdió el contexto gráfico' },
  'glcrash.que':           { es: 'El navegador liberó la tarjeta de video y el render se detuvo. Suele pasar <strong>al conectar o desconectar un proyector</strong>, o cuando el sistema cambia de GPU.' },
  'glcrash.guardado':      { es: 'Tu trabajo está guardado: al recargar vuelven las superficies y el código de Hydra.' },
  'glcrash.evitar':        { es: 'Para evitarlo: conecta el proyector <em>antes</em> de abrir el navegador y no cambies la configuración de pantallas con MiniMapper abierto.' },
  'glcrash.recargar':      { es: 'Recargar →' },

  // Panel
  'panel.colapsar':        { es: 'Colapsar panel' },
  'presentar':             { es: 'Presentar' },
  'presentar.title':       { es: 'Abre la salida en otra ventana: llévala al proyector y dale doble clic para pantalla completa. Sigue lo que hagas aquí.' },
  'presentar.title.dos':   { es: 'Abre la salida {id} en otra ventana: llévala a su proyector y dale doble clic para pantalla completa. Sigue lo que hagas aquí.' },
  'pestana.mapear':        { es: 'mapear' },
  'pestana.interaccion':   { es: 'interacción' },
  'pestana.interaccion.title': { es: 'Mouse y cámara como lecturas para las superficies y para Hydra' },
  'pestana.salidas':       { es: 'salidas' },
  'pestana.salidas.title': { es: 'Uno o dos proyectores y la resolución de cada uno' },

  // Estado de la salida (debajo de Presentar)
  'salida.cerrada':        { es: 'salida cerrada' },
  'salida.vista':          { es: 'vista a {w}×{h}' },
  'salida.abiertas':       { es: '{n} salidas abiertas' },
  'salida.abierta':        { es: 'salida abierta · {w}×{h}' },
  'salida.vista.title':    { es: 'En modo edición, el lienzo se dibuja a la escala de la salida: lo que queda dentro del marco ámbar es lo que se proyecta.' },
  'salida.region.cerrada': { es: 'cerrada' },
  'salida.region.abierta': { es: 'abierta' },
  'salida.region.escala':  { es: 'su pantalla es {w}×{h}: se escala' },
  'salida.regiones.title': { es: 'En modo edición se ve el lienzo entero: cada marco ámbar es lo que proyecta una salida.' },

  // Superficies
  'superficies':           { es: 'superficies' },
  'quad.nuevo':            { es: '+ Quad' },
  'libre.nuevo':           { es: '+ Libre' },
  'quad.nombre':           { es: 'Quad' },
  'libre.nombre':          { es: 'Libre' },
  'fuente.grid':           { es: 'Rejilla' },
  'fuente.hydra':          { es: 'Hydra' },
  'fuente.video':          { es: 'Video' },
  'fuente.image':          { es: 'Imagen' },
  'fuente.camera':         { es: 'Cámara' },
  'fuente.pantalla':       { es: 'Pantalla' },
  'fuente.carousel':       { es: 'Carrusel' },
  'fuente.p5':             { es: 'Código p5' },
  'archivo':               { es: 'Archivo' },
  'pantalla.elegir':       { es: 'Elegir' },
  'enlace.pegar':          { es: 'pega el enlace' },
  'enlace.url':            { es: 'URL' },
  'p5.arrancar':           { es: 'Arrancar el sketch de nuevo (CTRL+Enter)' },
  'p5.detener':            { es: 'Detener el sketch' },
  'p5.linea':              { es: 'línea {n}' },
  'carrusel.imagen':       { es: '+ imagen' },
  'carrusel.mic.title':    { es: 'Activar/desactivar detección de aplauso' },
  'carrusel.sensibilidad': { es: 'sensibilidad' },

  // Color, parte y señal de un quad
  'parte':                 { es: 'parte' },
  'parte.title':           { es: 'Qué parte de la fuente muestra esta superficie. Con dos proyectores: un quad en cada uno, con su mitad de la misma textura' },
  'parte.completa':        { es: 'completa' },
  'parte.izquierda':       { es: 'mitad izquierda' },
  'parte.derecha':         { es: 'mitad derecha' },
  'color.nivel':           { es: 'nivel' },
  'color.saturacion':      { es: 'saturación' },
  'color.tinte':           { es: 'tinte' },
  'neutro.title':          { es: 'Volver a los valores neutros' },
  'senal':                 { es: 'señal' },
  'senal.manual':          { es: 'manual' },
  'senal.aplicado':        { es: 'valor aplicado' },
  'destino':               { es: 'destino' },
  'invertir':              { es: 'invertir' },
  'si':                    { es: 'sí' },
  'no':                    { es: 'no' },
  'reproduce':             { es: 'reproduce' },
  'reproduce.title':       { es: 'Sí: el video corre sólo con la señal arriba, y al apagarse se detiene y vuelve al principio. No: corre siempre' },
  'reproduce.senal':       { es: 'con señal' },
  'reproduce.siempre':     { es: 'siempre' },
  'rampa.subida':          { es: 'subida' },
  'rampa.bajada':          { es: 'bajada' },
  'rampa.subida.title':    { es: 'Segundos para ir de 0 a 1 cuando la lectura sube' },
  'rampa.bajada.title':    { es: 'Segundos para volver cuando la lectura baja' },
  'rampa.golpe':           { es: '. 0 = de golpe' },

  // Escenas y reproducción
  'escenas':               { es: 'escenas' },
  'escena.nueva':          { es: 'nueva escena' },
  'escena.eliminar':       { es: 'eliminar escena' },
  'escena.segundos':       { es: 's' },
  'reproducir.una':        { es: 'reproducir una vez' },
  'reproducir.loop':       { es: 'loop' },
  'reproducir.azar':       { es: 'aleatoria' },
  'escenas.borrar':        { es: 'Borrar las demás escenas' },
  'escenas.borrar.title':  { es: 'Deja sólo la escena actual y elimina las demás' },
  'escenas.borrar.confirmar': { es: '¿Eliminar todas las escenas?' },

  // Interacción: fuentes
  'equipos':               { es: 'equipos' },
  'fuentes':               { es: 'fuentes' },
  'fuente.mouse':          { es: 'mouse' },
  'fuente.mouse.title':    { es: 'Un recuadro: arrastra dentro y publica x e y, de 0 a 1. Elígelas como señal de un quad o léelas en Hydra con sensor.x' },
  'fuente.camara':         { es: 'cámara' },
  'fuente.camara.title':   { es: 'Detecta la cara más grande y publica cercania, cerca, cara_x y movimiento. Nada se graba ni sale de esta computadora' },
  'fuente.manos':          { es: 'manos' },
  'fuente.manos.title':    { es: 'Con la misma cámara, busca hasta dos manos y publica mano, mano_x, mano_y (y mano2…), de 0 a 1. La imagen de la cámara no se proyecta' },
  'fuente.silueta':        { es: 'silueta' },
  'fuente.silueta.title':  { es: 'Con la misma cámara, separa a la persona del fondo. Publica presencia y silueta_x, y la máscara se lee en Hydra con s0.init({ src: silueta })' },
  'fuente.mic':            { es: 'mic' },
  'fuente.mic.title':      { es: 'El micrófono publica volumen, de 0 a 1. Es el mismo que avanza el carrusel con el aplauso' },
  'camara.vista':          { es: 'Lo que ve la cámara' },
  'umbral':                { es: 'umbral' },
  'umbral.title':          { es: 'La cercanía a partir de la cual cerca vale 1. Se recuerda en esta computadora' },
  'ganancia':              { es: 'ganancia' },
  'ganancia.title':        { es: 'Cuánto hay que hacer ruido para llegar a 1' },
  'senal.estado.title':    { es: 'Las lecturas que llegan: elígelas como señal de un quad o de una pista, o léelas en Hydra con sensor.nombre o rampa(\'nombre\', segundos)' },
  'senal.estado.vivo':     { es: 'señal · {lecturas}' },
  'senal.estado.ninguna':  { es: 'señal · ninguna' },
  'senal.estado.apagado':  { es: 'señal · enciende el mouse, la cámara o el mic' },

  // Interacción: avisos de la cámara, manos y silueta
  'aviso.caras.cargando':  { es: 'cargando el detector de caras…' },
  'aviso.detector.cargando': { es: 'cargando el detector… la primera vez tarda unos segundos' },
  'aviso.camara.permiso':  { es: 'esperando el permiso de la cámara…' },
  'aviso.camara.negada':   { es: 'sin permiso para la cámara (sirve la página por http://localhost o https://)' },
  'aviso.no.se.pudo':      { es: 'no se pudo: {error}' },
  'aviso.delegado':        { es: '{fuente} · en la {delegado}: la GPU iba más lenta' },
  'aviso.manos.cargando':  { es: 'cargando el modelo de manos…' },
  'aviso.silueta.cargando': { es: 'cargando el modelo de silueta…' },
  'aviso.en.gpu':          { es: '{fuente} · en la GPU' },
  'aviso.en.cpu':          { es: '{fuente} · en la CPU' },
  'aviso.modelo.red':      { es: 'no se pudo bajar el modelo. Hace falta internet la primera vez; después queda guardado en el navegador' },

  // Escena por señal
  'escena.senal':          { es: 'escena por señal' },
  'escena.senal.ninguna':  { es: 'ninguna' },
  'escena.senal.nota':     { es: 'Cuando {senal} pasa del umbral, va a la siguiente escena. Espera {s} s antes de poder cambiar otra vez.' },
  'escena.senal.vacia':    { es: 'Una lectura que pasa un umbral cambia de escena. Hacen falta dos escenas o más.' },

  // Sonido: pistas
  'sonido':                { es: 'sonido' },
  'pista.nueva':           { es: 'Pista' },
  'pista.nueva.title':     { es: 'Un archivo de audio o un enlace. Suena desde esta ventana, no desde la salida' },
  'pista.parar':           { es: 'Parar y volver al principio' },
  'pista.sonar':           { es: 'Sonar' },
  'pista.enlace':          { es: 'o pega el enlace' },
  'pista.volumen':         { es: 'volumen' },
  'pista.volumen.fijo':    { es: 'El volumen fijo: la lectura mueve la velocidad' },
  'pista.volumen.maximo':  { es: 'El máximo: con señal, la lectura decide cuánto de este volumen suena' },
  'pista.siempre':         { es: 'siempre' },
  'pista.ahora':           { es: 'lo que suena ahora' },
  'pista.mueve':           { es: 'mueve' },
  'pista.mueve.title':     { es: 'Qué sigue a la lectura: el volumen, o la velocidad (y con ella el tono) con el volumen fijo' },
  'pista.mueve.volumen':   { es: 'volumen' },
  'pista.mueve.velocidad': { es: 'velocidad' },
  'pista.lenta':           { es: 'lenta' },
  'pista.rapida':          { es: 'rápida' },
  'pista.lenta.title':     { es: 'La velocidad con la lectura en 0. 1 = normal' },
  'pista.rapida.title':    { es: 'La velocidad con la lectura en 1. 1 = normal' },
  'pista.subida.velocidad': { es: 'Segundos para ir de lenta a rápida' },
  'pista.bajada.velocidad': { es: 'Segundos para volver a lenta' },
  'pista.subida.volumen':  { es: 'Segundos para subir del silencio al volumen' },
  'pista.bajada.volumen':  { es: 'Segundos para volver al silencio' },
  'pista.bucle':           { es: 'bucle' },
  'pista.bucle.title':     { es: 'Al terminar vuelve a empezar' },
  'pista.vacia':           { es: 'Un archivo de audio o un enlace. Con una señal, el volumen o la velocidad siguen a la lectura; sin ella, suena siempre. Suena desde esta ventana: conecta aquí las bocinas.' },
  'pista.error.abrir':     { es: 'No se pudo abrir el audio. Revisa el enlace o usa Archivo.' },
  'pista.error.local':     { es: 'Vuelve a cargar {nombre} con Archivo: un archivo local no se guarda.' },
  'pista.error.vacia':     { es: 'Primero carga un archivo o pega un enlace.' },
  'pista.error.sonar':     { es: 'El navegador no la dejó sonar: {error}' },

  // Equipos (las tarjetas vienen de equipos.js y no se traducen aquí)
  'equipo.elegir':         { es: 'elige tu equipo' },
  'equipo.quitar.title':   { es: 'Quitar esta sección. Vuelve con ?equipos={grupo}' },
  'equipo.encender':       { es: 'encender' },
  'equipo.encender.title': { es: 'Enciende las fuentes que usa este proyecto' },
  'equipo.sin':            { es: 'sin interacción' },

  // Salidas: proyectores
  'proyectores':           { es: 'proyectores' },
  'montaje.una':           { es: '1 salida' },
  'montaje.dos':           { es: '2 salidas' },
  'montaje.dos.title':     { es: 'Un lienzo continuo en dos proyectores, lado a lado: A a la izquierda, B a la derecha' },
  'montaje.nota.dos':      { es: 'Con dos salidas, el lienzo es el de los dos proyectores juntos, y cada uno muestra su parte. Presentar abre A y B por separado: lleva cada ventana a su proyector y dale doble clic. Lo que ya estaba queda en el centro, sobre la costura.' },
  'montaje.nota.res':      { es: 'La resolución es la del proyector. Si la pantalla de una salida no coincide, su línea de arriba se pone en ámbar: la imagen se escala.' },
  'montaje.nota.color':    { es: 'Para igualar dos proyectores: pon el gris en las dos salidas y mueve la que se vea distinta hasta que no se note la costura. La temperatura corrige una lámpara más amarilla o más azul.' },
  'montaje.salida':        { es: 'salida' },
  'montaje.ventana':       { es: 'ventana (como siempre)' },
  'montaje.hydra.title':   { es: 'La textura de Hydra con dos salidas: alta da más detalle por proyector; normal pesa menos (para una máquina lenta o Firefox)' },
  'montaje.hydra.alta':    { es: 'alta' },
  'montaje.hydra.normal':  { es: 'normal' },

  // Salidas: color por ventana y patrones
  'correccion.color':      { es: 'color' },
  'patron':                { es: 'patrón' },
  'patron.title':          { es: 'Un patrón en la salida para comparar proyectores. No se guarda: se apaga al cerrar el editor' },
  'patron.no':             { es: 'nada' },
  'patron.blanco':         { es: 'blanco' },
  'patron.gris':           { es: 'gris 50%' },
  'patron.barras':         { es: 'barras de color' },
  'correccion.brillo':     { es: 'brillo' },
  'correccion.contraste':  { es: 'contraste' },
  'correccion.saturacion': { es: 'saturación' },
  'correccion.tono':       { es: 'tono' },
  'correccion.temperatura': { es: 'temperatura' },
  'correccion.temperatura.title': { es: 'Hacia la izquierda, más azul (fría); hacia la derecha, más roja (cálida)' },
  'correccion.neutro':     { es: '↺ neutro' },

  // Sesión
  'sesion.guardar':        { es: 'Guardar sesión' },
  'sesion.guardar.title':  { es: 'Descarga un archivo .json con todas las escenas, superficies y código' },
  'sesion.cargar':         { es: 'Cargar sesión' },
  'sesion.cargar.title':   { es: 'Abre un archivo .json guardado antes y reemplaza el trabajo actual' },
  'sesion.invalida':       { es: 'Archivo de sesión inválido.' },

  // Cámara y micrófono (avisos del navegador)
  'camara.sin.soporte':    { es: 'Tu navegador no soporta acceso a cámara.' },
  'camara.no.encontrada':  { es: 'No se encontró ninguna cámara conectada.' },
  'camara.denegada':       { es: 'Permiso de cámara denegado.' },
  'camara.en.uso':         { es: 'La cámara está en uso por otra aplicación.' },
  'camara.error':          { es: 'No se pudo acceder a la cámara.' },
  'mic.sin.soporte':       { es: 'Tu navegador no soporta acceso al micrófono.' },
  'mic.denegado':          { es: 'Permiso de micrófono denegado.' },
  'mic.no.encontrado':     { es: 'No se encontró micrófono.' },
  'mic.error':             { es: 'No se pudo acceder al micrófono.' },

  // Pantalla y video (avisos debajo del quad)
  'pantalla.sin.soporte':  { es: 'Este navegador no puede capturar pantalla aquí. Sirve la página con python3 -m http.server en vez de abrir el archivo directo.' },
  'pantalla.termino':      { es: 'Terminó la compartición. Elige pantalla otra vez para seguir.' },
  'pantalla.compartiendo': { es: 'Compartiendo pantalla.' },
  'pantalla.error':        { es: 'No se pudo capturar la pantalla.' },
  'video.h264':            { es: 'El navegador no pudo leer ese video. Tiene que ser H.264/MP4.' },

  // Enlaces (normalizeSourceUrl)
  'enlace.http':           { es: 'El navegador bloquea un archivo http dentro de una página https. Busca la versión https o usa Archivo.' },
  'enlace.giphy':          { es: 'Giphy → archivo {ext}' },
  'enlace.nube':           { es: 'nube → descarga directa' },
  'enlace.nube.explorador': { es: 'Ese enlace es del explorador. En la nube usa Compartir y pega el enlace /share/.' },
  'enlace.tenor':          { es: 'Tenor no da enlace directo. Usa su botón de descarga y carga el archivo con Archivo.' },
  'enlace.dropbox':        { es: 'Dropbox → archivo directo' },
  'enlace.sin.archivo':    { es: '{sitio} no entrega el archivo. Ponlo en Pantalla y comparte la pestaña, o descarga el video y cárgalo con Archivo.' },
  'enlace.drive':          { es: 'Google Drive no sirve el archivo a otra página. Ponlo en Pantalla y comparte la pestaña, o descárgalo y cárgalo con Archivo.' },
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
}

aplicarIdioma();
