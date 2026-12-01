// SPDX-FileCopyrightText: 2026 Emilio Ocelotl
// SPDX-License-Identifier: AGPL-3.0-or-later
//
// MiniMapper sources for Hydra: your own images and videos, and share links, as Hydra sources.
//
//   await loadScript('https://cdn.jsdelivr.net/gh/EmilioOcelotl/minimapper@v0.1.0/fuentes.js')
//
//   // drag cat.jpg and loop.mp4 onto the page: they stay in this browser
//   s0.initImage('cat.jpg')
//   s1.initVideo('loop.mp4')
//   s2.initVideo('https://giphy.com/gifs/cat-dancing-3o7aD2saalBwwftBIY')
//   src(s0).blend(src(s1)).modulate(src(s2)).out()
//
//   files()            lists what this browser has
//   forget('cat.jpg')  removes it
//
// Files are kept in this browser (IndexedDB), for the page that loaded the script: what you
// drop on hydra.ojack.xyz is not on another site, and a shared Hydra link carries the code,
// not the files. https://github.com/EmilioOcelotl/minimapper
//
// ---
//
// Lo que hace, en español: envuelve initImage e initVideo de las fuentes de Hydra.
//   - Un nombre sin esquema ('gato.jpg') se busca entre los archivos que se soltaron en la
//     página y entra por su blob:, del mismo origen, sin CORS.
//   - Un enlace pasa por el normalizador (el mismo de MiniMapper): Giphy, Dropbox y la nube se
//     traducen; YouTube, Tenor y Drive dicen por qué no sirven.
//   - Lo que no reconoce pasa tal cual: el código de Hydra que ya existe no cambia.
// Script clásico, no módulo, porque loadScript() mete un <script>. Hydra lo vuelve a correr
// cada vez que se evalúa el código, así que todo es idempotente.

(function () {
  'use strict';
  if (window.minimapperSources) { window.minimapperSources.patch(); return; }

  // --- AVISOS ---
  // Por clave, como en i18n.js de MiniMapper, para que MiniMapper los pueda traducir con tr().
  const MESSAGES = {
    'enlace.giphy':           'Giphy → {ext} file',
    'enlace.nube':            'nube → direct download',
    'enlace.nube.explorador': 'That link is the file browser. In the cloud, use Share and paste the /share/ link.',
    'enlace.tenor':           'Tenor gives no direct link. Use its download button and drag the file onto the page.',
    'enlace.dropbox':         'Dropbox → direct file',
    'enlace.sin.archivo':     '{sitio} does not hand out the file. Share the tab with s0.initScreen(), or download the video and drag it onto the page.',
    'enlace.drive':           'Google Drive does not serve the file to other pages. Share the tab with s0.initScreen(), or download it and drag it onto the page.',
    'archivo.guardado':       '{name} saved → {code}',
    'archivo.reemplazado':    '{name} replaced → {code}',
    'archivo.falta':          '{name} is not in this browser. Drag it onto the page.',
    'archivo.gif':            '{name}: a GIF from your computer stays still in Hydra. Giphy links move.',
    'archivo.tipo':           'Only images and videos: {name}',
    'archivo.ninguno':        'No files in this browser yet. Drag images or videos onto the page.',
    'archivo.olvidado':       '{name} removed',
    'archivo.sin.guardar':    'This browser does not keep files here (private window?). They last until you reload.'
  };
  const message = (key, vars = {}) =>
    (MESSAGES[key] || key).replace(/\{(\w+)\}/g, (_, k) => (vars[k] != null ? vars[k] : ''));

  // --- NORMALIZADOR DE ENLACES ---
  // Copia de normalizeSourceUrl() de sketch.js, con los avisos como claves. Pura: no toca el
  // DOM, ni la red, ni el estado. Devuelve { url, ok, key, vars }:
  //   ok:true  + key null   paso libre, no había nada que traducir
  //   ok:true  + key        se tradujo; el aviso dice qué se reconoció
  //   ok:false + key        reconocido y no sirve: no hay nada que cargar
  const DIRECT_FILE_RE = /\.(mp4|webm|ogv|mov|m4v|gif|png|jpe?g|webp|avif)$/i;
  const NO_DIRECT_FILE = [
    { re: /(^|\.)(youtube\.com|youtu\.be)$/i, sitio: 'YouTube' },
    { re: /(^|\.)vimeo\.com$/i,                 sitio: 'Vimeo' },
    { re: /(^|\.)instagram\.com$/i,             sitio: 'Instagram' },
    { re: /(^|\.)tiktok\.com$/i,                sitio: 'TikTok' },
    { re: /(^|\.)(twitter\.com|x\.com)$/i,      sitio: 'X' },
    { re: /(^|\.)(drive|docs)\.google\.com$/i,  key: 'enlace.drive' }
  ];

  // El ID es lo único que hace falta de un enlace de Giphy. En el archivo
  // (media<N>.giphy.com/media/[v1.<blob>/]<ID>/giphy.gif) es el penúltimo segmento.
  function giphyId(host, path) {
    const segs = path.split('/').filter(Boolean);
    const valid = (s) => /^[A-Za-z0-9]{7,}$/.test(s);
    if (host.startsWith('media')) {
      if (segs.length < 2) return null;
      const last = segs[segs.length - 1];
      const cand = DIRECT_FILE_RE.test(last) ? segs[segs.length - 2] : last;
      return valid(cand) ? cand : null;
    }
    const i = segs.findIndex((s) => ['gifs', 'clips', 'stickers', 'embed', 'media'].includes(s));
    if (i < 0 || !segs[i + 1]) return null;
    const tail = segs[i + 1].split('-').pop();
    return valid(tail) ? tail : null;
  }

  function normalize(raw, kind) {
    const pass = (url, key = null, vars = {}) => ({ url, ok: true, key, vars });
    const stop = (key, vars = {}) => ({ url: null, ok: false, key, vars });

    const text = (raw || '').trim();
    if (!text) return pass('');

    // Lo pegado puede traer texto alrededor o ser el <iframe> entero del botón Embed
    const found = text.match(/https?:\/\/[^\s"'<>]+/);
    let candidate = found ? found[0] : text;
    if (!/^https?:\/\//i.test(candidate)) {
      if (!/^[\w.-]+\.[a-z]{2,}(\/|$)/i.test(candidate)) return pass(text);
      candidate = 'https://' + candidate;
    }

    let u;
    try { u = new URL(candidate); } catch (e) { return pass(text); }
    const host = u.hostname.toLowerCase();

    if (/(^|\.)giphy\.com$/.test(host)) {
      const id = giphyId(host, u.pathname);
      if (!id) return pass(candidate);
      const ext = kind === 'image' ? 'gif' : 'mp4';
      return pass(`https://media.giphy.com/media/${id}/giphy.${ext}`, 'enlace.giphy', { ext });
    }

    if (host === 'nube.ocelotl.cc') {
      const share = u.pathname.match(/^\/share\/([^/]+)(\/.*)?$/);
      if (share) return pass(`${u.origin}/api/public/dl/${share[1]}${share[2] || ''}`, 'enlace.nube');
      if (u.pathname.startsWith('/files/')) return stop('enlace.nube.explorador');
      return pass(candidate);
    }

    if (/(^|\.)tenor\.com$/.test(host) && !host.startsWith('media')) return stop('enlace.tenor');

    if (/(^|\.)dropbox\.com$/.test(host)) {
      u.searchParams.delete('dl');
      u.searchParams.set('raw', '1');
      return pass(u.toString(), 'enlace.dropbox');
    }

    for (const site of NO_DIRECT_FILE) {
      if (site.re.test(host)) return site.key ? stop(site.key) : stop('enlace.sin.archivo', { sitio: site.sitio });
    }

    return pass(candidate);
  }

  // --- ARCHIVOS GUARDADOS ---
  // IndexedDB del origen de la página, por nombre de archivo: el nombre es lo que se escribe
  // en el código. Soltar otro con el mismo nombre lo reemplaza. Si IndexedDB no abre (ventana
  // privada en algunos navegadores), los archivos viven en memoria hasta recargar.
  const DB_NAME = 'minimapper-fuentes';
  const STORE = 'archivos';
  const memory = new Map();     // respaldo sin IndexedDB
  const urls = new Map();       // nombre → blob: vigente, para no crear uno por evaluación
  let dbPromise = null;

  function openDb() {
    if (!dbPromise) {
      dbPromise = new Promise((resolve) => {
        let req;
        try { req = indexedDB.open(DB_NAME, 1); } catch (e) { resolve(null); return; }
        req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'name' });
        req.onsuccess = () => resolve(req.result);
        req.onerror = () => resolve(null);
        req.onblocked = () => resolve(null);
      });
    }
    return dbPromise;
  }

  async function request(mode, fn) {
    const db = await openDb();
    if (!db) return undefined;
    return new Promise((resolve, reject) => {
      let req;
      try {
        const tx = db.transaction(STORE, mode);
        req = fn(tx.objectStore(STORE));
        tx.oncomplete = () => resolve(req && req.result);
        tx.onerror = () => reject(tx.error);
        tx.onabort = () => reject(tx.error);
      } catch (e) { reject(e); }
    });
  }

  async function put(file) {
    const record = { name: file.name, type: file.type, size: file.size, blob: file, added: Date.now() };
    const existed = memory.has(file.name) || !!(await get(file.name));
    memory.set(file.name, record);
    let kept = true;
    try { if ((await request('readwrite', (s) => s.put(record))) === undefined) kept = false; }
    catch (e) { kept = false; }
    const old = urls.get(file.name);
    if (old) { URL.revokeObjectURL(old); urls.delete(file.name); }
    return { existed, kept };
  }

  async function get(name) {
    if (memory.has(name)) return memory.get(name);
    try {
      const record = await request('readonly', (s) => s.get(name));
      if (record) memory.set(name, record);
      return record || null;
    } catch (e) { return null; }
  }

  async function list() {
    let records = [];
    try { records = (await request('readonly', (s) => s.getAll())) || []; } catch (e) {}
    const names = new Set(records.map((r) => r.name));
    for (const r of memory.values()) if (!names.has(r.name)) records.push(r);
    return records.sort((a, b) => a.name.localeCompare(b.name));
  }

  async function remove(name) {
    memory.delete(name);
    const old = urls.get(name);
    if (old) { URL.revokeObjectURL(old); urls.delete(name); }
    try { await request('readwrite', (s) => s.delete(name)); } catch (e) {}
  }

  function urlFor(record) {
    if (!urls.has(record.name)) urls.set(record.name, URL.createObjectURL(record.blob));
    return urls.get(record.name);
  }

  // --- QUÉ VA POR initImage Y QUÉ POR initVideo ---
  // Hydra sube una imagen una sola vez (dynamic = false): un GIF se queda quieto. Por eso
  // Giphy va siempre como mp4 por initVideo, aunque se haya llamado initImage.
  const IMAGE_RE = /\.(gif|png|jpe?g|webp|avif|bmp|svg)(\?|#|$)/i;
  const VIDEO_RE = /\.(mp4|webm|ogv|mov|m4v)(\?|#|$)/i;
  const kindOfType = (type) => (/^video\//.test(type) ? 'video' : 'image');
  const kindOfUrl = (url, asked) => (VIDEO_RE.test(url) ? 'video' : IMAGE_RE.test(url) ? 'image' : asked);
  const hasScheme = (s) => /^[a-z][a-z0-9+.-]*:/i.test(s);

  async function resolve(raw, asked) {
    const text = String(raw == null ? '' : raw).trim();
    if (!text) return { url: text, kind: asked };
    if (!hasScheme(text)) {
      const record = await get(text);
      if (record) {
        if (record.type === 'image/gif') notify(message('archivo.gif', { name: text }));
        return { url: urlFor(record), kind: kindOfType(record.type) };
      }
      // Un nombre suelto que no está: se avisa y se pasa igual, por si la página lo sirve.
      if (!text.includes('/')) {
        notify(message('archivo.falta', { name: text }), true);
        return { url: text, kind: asked };
      }
    }
    const res = normalize(text, 'video');
    if (res.key) notify(message(res.key, res.vars), !res.ok);
    if (!res.ok) return null;
    return { url: res.url, kind: kindOfUrl(res.url, asked) };
  }

  // --- LAS FUENTES DE HYDRA ---
  // Se parchea el prototipo, así valen s0–s3 y cualquier fuente que se cree después. Si Hydra
  // todavía no existe al cargar el script, minimapperSources.patch() se puede llamar después.
  let original = null;

  function load(source, raw, params, asked) {
    const token = {};
    source.__minimapperLoad = token;   // si se llama dos veces seguidas, gana la última
    resolve(raw, asked).then((r) => {
      if (!r || source.__minimapperLoad !== token) return;
      (r.kind === 'video' ? original.initVideo : original.initImage).call(source, r.url, params);
    });
  }

  function patch(source) {
    const sample = source || window.s0;
    const proto = sample && Object.getPrototypeOf(sample);
    if (!proto || typeof proto.initImage !== 'function' || typeof proto.initVideo !== 'function') return false;
    if (proto.__minimapper) return true;
    original = { initImage: proto.initImage, initVideo: proto.initVideo };
    proto.initImage = function (url = '', params) { load(this, url, params, 'image'); };
    proto.initVideo = function (url = '', params) { load(this, url, params, 'video'); };
    Object.defineProperty(proto, '__minimapper', { value: original });
    return true;
  }

  // --- SOLTAR ARCHIVOS EN LA PÁGINA ---
  // En la fase de captura de window, antes que el editor: el de Hydra intentaría pegar el
  // archivo como texto. Un drop de archivos no se deja pasar nunca, porque el navegador
  // abriría el archivo y se iría de la página.
  const hasFiles = (e) => !!e.dataTransfer && Array.from(e.dataTransfer.types || []).includes('Files');

  function onDragOver(e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.stopPropagation();
    e.dataTransfer.dropEffect = 'copy';
  }

  async function onDrop(e) {
    if (!hasFiles(e)) return;
    e.preventDefault();
    e.stopPropagation();
    const lines = [];
    let lost = false;
    for (const file of Array.from(e.dataTransfer.files)) {
      if (!/^(image|video)\//.test(file.type)) { lines.push(message('archivo.tipo', { name: file.name })); continue; }
      const { existed, kept } = await put(file);
      if (!kept) lost = true;
      const call = kindOfType(file.type) === 'video' ? 'initVideo' : 'initImage';
      const code = `s0.${call}('${file.name.replace(/\\/g, '\\\\').replace(/'/g, "\\'")}')`;
      lines.push(message(existed ? 'archivo.reemplazado' : 'archivo.guardado', { name: file.name, code }));
    }
    if (lost) lines.push(message('archivo.sin.guardar'));
    notify(lines.join('\n'), lost);
  }

  window.addEventListener('dragenter', onDragOver, true);
  window.addEventListener('dragover', onDragOver, true);
  window.addEventListener('drop', onDrop, true);

  // --- AVISO EN LA PÁGINA ---
  // La consola no la ve quien empieza. Un recuadro chico abajo a la derecha, que no toma
  // clics y se va solo. También va a la consola.
  let box = null;
  let timer = null;

  function notify(text, warn = false) {
    if (!text) return;
    (warn ? console.warn : console.log)('[minimapper] ' + text);
    if (!document.body) return;
    if (!box) {
      box = document.createElement('div');
      box.setAttribute('role', 'status');
      box.style.cssText = [
        'position:fixed', 'right:12px', 'bottom:12px', 'z-index:2147483647', 'max-width:min(480px,calc(100vw - 24px))',
        'padding:8px 12px', 'background:rgba(0,0,0,.85)', 'color:#fff', 'border-left:3px solid #ffc840',
        'font:12px/1.5 ui-monospace,Menlo,Consolas,monospace', 'white-space:pre-wrap', 'pointer-events:none',
        'border-radius:2px', 'transition:opacity .3s', 'opacity:0'
      ].join(';');
      document.body.appendChild(box);
    }
    box.textContent = text;
    box.style.borderLeftColor = warn ? '#ff6a5a' : '#ffc840';
    box.style.opacity = '1';
    clearTimeout(timer);
    timer = setTimeout(() => { box.style.opacity = '0'; }, 6000);
  }

  // --- API ---
  async function files() {
    const records = await list();
    if (!records.length) { notify(message('archivo.ninguno')); return []; }
    const size = (n) => (n > 1e6 ? (n / 1e6).toFixed(1) + ' MB' : Math.max(1, Math.round(n / 1e3)) + ' kB');
    notify(records.map((r) => `${r.name}  ${size(r.size)}`).join('\n'));
    return records.map((r) => r.name);
  }

  async function forget(name) {
    await remove(name);
    notify(message('archivo.olvidado', { name }));
  }

  window.minimapperSources = {
    version: '0.1.0',
    normalize, message, MESSAGES,
    resolve, patch, files, forget,
    get, put, list, remove
  };
  if (!('files' in window)) window.files = files;
  if (!('forget' in window)) window.forget = forget;

  patch();
})();
