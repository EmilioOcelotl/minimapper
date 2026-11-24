// Las tarjetas de la sección "equipos" de la pestaña de interacción. Sólo se bajan con
// ?equipos=<grupo> (ver iniciarEquipos en sketch.js). Un grupo es una lista de proyectos:
//
//   id       clave corta, sin espacios: se recuerda cuál eligió cada laptop
//   caso     lo que propone el proyecto. Nunca el nombre de quien lo hizo
//   breve    el nombre breve del equipo, cuando lo den ('' mientras tanto)
//   idea     una frase: qué pasa en la pieza
//   usa      fuentes del panel: 'camara', 'mic', 'mouse'. [] = sin interacción
//   lecturas las que conviene mirar en vivo
//   receta   pasos con lo que hay en minimapper; `así` se vuelve código
//   nota     lo que hay que resolver fuera de minimapper

// Enlaces del grupo que encabezan la bienvenida, arriba de los de siempre.
export const RECURSOS = {
  'lab-cct': [
    { texto: 'Página del curso', url: 'https://emilioocelotl.github.io/centro-2027-I/lab-cct/', nota: 'lab-cct' },
    { texto: 'Ejemplos de interacción', url: 'https://emilioocelotl.github.io/centro-2027-I/lab-cct/interaccion/', nota: 'sesión 9' },
  ],
}

// Vacías desde el 24 nov 2026: pasó la proyección final y no se publican nombres de equipos.
// Con la lista vacía, la sección "equipos" no aparece.
export const EQUIPOS = {
  'lab-cct': [],
}
