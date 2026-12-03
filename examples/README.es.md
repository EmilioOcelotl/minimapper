[English](README.md) · **Español**

# Ejemplos

![Los nueve pasos de MiniMapper como una forma libre: abre, dibuja, calibra, elige la fuente, cambia la textura, presenta, ajusta en el muro, haz que reaccione, guarda](../assets/img/minimapper-pasos.png)

Cinco sesiones que siguen los nueve pasos de MiniMapper. Cada una empieza en un paso y te deja
algo para cambiar. Para abrir una, baja el `.json` y usa **↑ Cargar sesión**: reemplaza lo
que hay en pantalla, así que guarda primero lo tuyo.

| Sesión | Pasos | Qué trae | Qué hacer |
|---|---|---|---|
| [01-calibrate](01-calibrate.json) | 2 · 3 | un quad y una forma libre en rejilla | arrastra las esquinas hasta que la rejilla caiga sobre tu superficie |
| [02-sources](02-sources.json) | 4 | una imagen, un video de Giphy, un sketch de p5 y una rejilla vacía | ponle a la cuarta superficie una fuente tuya |
| [03-texture](03-texture.json) | 5 | tres superficies con Hydra, dos escenas en bucle | cambia `osc(40)` por `osc(10)` y aprieta CTRL+Enter |
| [04-two-projectors](04-two-projectors.json) | 6 · 7 | dos salidas, una superficie y media textura en cada una | abre las salidas A y B y empata la costura en el muro |
| [05-react](05-react.json) | 8 | Hydra que sigue la cercanía y un video que aparece cuando alguien se acerca | enciende la cámara en la pestaña de interacción |

El paso 9 es el regreso: **↓ Guardar sesión** te da un archivo como éstos.

- **02** y **05** traen sus imágenes y videos de Giphy y de Wikimedia, así que necesitan red.
- **04** pone dos salidas a 1920×1080. Cambia la resolución en la pestaña de salidas para que
  coincida con tus proyectores.
- **05** se queda oscuro a la derecha hasta que la cámara ve una cara. Sin cámara, usa el
  recuadro del mouse en la pestaña de interacción: elige `x` como señal del video y escribe
  `follow('x')` en Hydra.

La imagen de 02 es *La gran ola de Kanagawa* de Hokusai (dominio público, de Wikimedia
Commons).
