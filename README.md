![MiniMapper: four warped surfaces, each with its own Hydra code](/assets/img/minimapper-portada.jpg)

# MiniMapper

**English** · [Español](README.es.md)

MiniMapper is a projection mapping tool that runs directly in the browser. It is free and
open-source.

You draw surfaces, fit them onto a wall or an object and give them Hydra, a p5 sketch, video,
an image, a camera or another window on your computer. Surfaces can respond to the camera, to
hands, to a person's silhouette or to the microphone, and the canvas can be split across two
projectors.

Open it at [minimapper.ocelotl.cc](https://minimapper.ocelotl.cc/), with no account and nothing
to install.

> Works best in **Chrome** or **Firefox**.

## Tour

![The MiniMapper tour as a freeform shape: open, draw, calibrate, choose a source, change the texture, open output, adjust on the wall, make it react, save](/assets/img/minimapper-pasos-en.svg)

The [examples](examples/) are sessions that start at these steps. The [tour](https://minimapper.ocelotl.cc/tour/) walks through them one by one.

## Running it on your computer

There is no build step and no dependencies. Clone the repository and serve the folder:

```bash
python3 -m http.server
```

then open `http://localhost:8000`. Double-clicking `index.html` also works, but from `file://`
the browser won't give you the microphone, the camera or screen capture. When served, it also
works offline after the first load.

If you edit the code, reload with **CTRL + SHIFT + R**: a normal reload serves the cached
version.

## Basics

![Edit mode: the panel with each surface's code and the control points in view](/assets/img/minimapper-edicion-en.jpg)

- Click ✦ (or **CTRL + SHIFT + H**) to switch between edit mode and **perform mode**, where
  only the image is left.
- The panel has three tabs: **map** (surfaces and scenes), **interaction** and **outputs**.
  Above them is **Open output**; below, saving and loading a session.
- The ‹ tab on the panel folds it away without leaving edit mode.

## Surfaces

![A quad being edited: the Hydra code in the panel, the corner and the handle on the surface](/assets/img/minimapper-codigo-en.jpg)

### Quad

A four-sided surface built as a quadratic Bézier patch (a 3×3 grid of control points).

- Click **+ Quad**, then click and drag on the canvas to define the area. Releasing creates the
  quad; ESC cancels.
- **Red points (corners):** they sit on the surface. Drag them to reposition it.
- **Yellow points (handles):** they bend the edges without touching the surface.
- Hold **M** while clicking any point to move the whole surface.

### Freeform

A freeform polygon with any number of vertices.

- Click **+ Freeform**, then click once on the canvas for each vertex.
- Close the shape with a **double click**, or by **clicking the first vertex** (it turns green
  when you get close).
- **M** + click moves the whole shape. At least 3 vertices; ESC cancels.

## Texture sources

![Calibration grid on two surfaces and a third one already running Hydra](/assets/img/minimapper-calibracion-en.jpg)

Each surface picks its source from the menu next to its name:

- **Grid:** the source of every new surface. It warps exactly the way the content will, so it
  helps you line the surface up with the object before you give it anything else. The bold
  lines match the tessellation, the circle makes curvature visible, and the amber mark in the
  top-left corner tells you whether it ended up rotated or flipped.
- **Hydra:** each surface has its own code and its own output (o0–o3), shown in its name
  (`Quad 0 — o0`). Run it with ▶ or **CTRL + Enter**; ■ stops it. With more than four Hydra
  surfaces, some share an output and therefore their code.
- **Video** and **Image:** a file from your computer (**File**) or a link. The link field
  understands what the share button gives you on Giphy and Dropbox, and tells you when a link
  can't work (YouTube, Vimeo, Instagram, Tenor). Video has to be H.264/MP4.
- **Camera:** the webcam (asks for permission).
- **Screen Grab:** another tab, window or application, through the button that appears when
  you pick it. This is how you project a YouTube video. Stop it from the browser's sharing bar.
- **Carousel:** several images that advance with a clap. The **mic** button on that row turns
  on the microphone and its sensitivity.
- **p5 code:** a p5.js sketch pasted exactly as it comes out of the p5 editor
  (`function setup()`, `function draw()`). It runs on its own and is used as a texture.
  `mouseX` doesn't reach it: that's what the interaction readings are for (`sensor.x`,
  `sensor.hand_x`).

Under the source, each surface has **level**, **saturation** and **tint**, and **part**: which
half of the texture it shows (full, left or right), to split one image across two surfaces.

Files from your computer (video, image, carousel) don't survive a reload and have to be loaded
again. Links, code and geometry do.

## Outside MiniMapper: your files in Hydra

`fuentes.js` brings two things from MiniMapper to the Hydra editor: your own images and videos,
and Giphy links.

```js
await loadScript('https://cdn.jsdelivr.net/gh/EmilioOcelotl/minimapper@v0.1.0/fuentes.js')
s0.initImage('photo.jpg')
s1.initVideo('https://giphy.com/gifs/cat-dancing-3o7aD2saalBwwftBIY')
src(s0).modulate(src(s1), .1).out()
```

Drag images or videos onto the page and use them by name. They stay in the browser when you
reload, but a shared Hydra link carries the code, not the files. `files()` lists what's stored
and `forget('photo.jpg')` deletes it.

A collage: three cat GIFs over an image of yours. In each `layer`, `mask(shape(4, .9, .01))`
cuts out a rectangle, `scale` sets the size (the second number corrects the width, because
Hydra stretches every source to the shape of the canvas), `rotate` the tilt and
`scrollX`/`scrollY` the position.

```js
await loadScript('https://cdn.jsdelivr.net/gh/EmilioOcelotl/minimapper@v0.1.0/fuentes.js')
s0.initImage('photo.jpg')
s1.initVideo('https://giphy.com/gifs/cat-friend-deltarune-Zu2IOj2zuMttTR1xLL')
s2.initVideo('https://giphy.com/gifs/animals-pets-funny-HUZg0XriVSvtNGdd2h')
s3.initVideo('https://giphy.com/gifs/cat-funny-WXB88TeARFVvi')

src(s0)
  .layer(src(s1).mask(shape(4, .9, .01)).scale(.5, .56).rotate(.08).scrollX(.25).scrollY(.15))
  .layer(src(s2).mask(shape(4, .9, .01)).scale(.4, .56).rotate(-.06).scrollX(-.25).scrollY(.2))
  .layer(src(s3).mask(shape(4, .9, .01)).scale(.55, .45).rotate(.04).scrollY(-.18))
  .out()
```

Without `photo.jpg` in the browser the background stays black and the cats still show. Hydra
has four sources, so the collage has four pieces; in MiniMapper each piece is a surface and
there's no such limit.

## Scenes

In **scenes**, each thumbnail is a different composition, with its duration in seconds. **+**
duplicates the current one. ▶ plays once, ⟳ loops and ⇄ shuffles, with a crossfade between
scenes. ESC stops playback.

## Output

**Open output** puts the output in another window: just the image, with no panel, no points
and no cursor. Drag it to the projector and **double-click** it for fullscreen. The output
follows what you do in the editor, even while you drag a point: a marker appears on the wall
over that point, so you know where it lands even with video on top.

With the output open, the editor draws the canvas at the projector's scale, with an amber
frame: what's inside is what gets projected. Below Open output you can see the output's size,
in amber if its display doesn't match.

Calibrate after going fullscreen: points are pixels of the window that projects.

## Two projectors

In the **outputs** tab, **2 outputs** spreads one continuous canvas across two projectors, A
on the left and B on the right, each at 1280×800 or 1920×1080. Open output becomes two
buttons, **A** and **B**, one per window.

- For an image that crosses the seam, put one surface in each region with the same source and
  set **part** to left half and right half. The grid shows whether they line up.
- Each output has its own **brightness, contrast, saturation, hue and temperature**, to match two
  different lamps. The test patterns (white, 50% gray, bars) show on the projector with the
  correction applied: put gray on both and adjust the one that looks different.
- Both windows share Hydra's clock. Feedback (`src(o0)`), `Math.random()` and a counter that adds
  up frame by frame are not shared: with two projectors, write time with `time`
  (`() => time * 0.6` instead of `() => c += 0.01`).

## Interaction

The **interaction** tab turns on sources that produce readings from 0 to 1. Nothing is recorded
and nothing leaves the computer.

| Button | Readings |
|---|---|
| **mouse** | `x`, `y`: a point you drag inside a box in the panel |
| **camera** | `proximity`, `near` (past the threshold), `face_x`, `motion` |
| **hands** | `hand`, `hand_x`, `hand_y`, and `hand2`, `hand2_x`, `hand2_y` |
| **silhouette** | `presence`, `silhouette_x`, and the person's mask as an image |
| **mic** | `volume` |

Readings are used in three places:

- **On a surface:** its **signal** menu drives level, saturation or tint, with **rise** and
  **fall** in seconds. A video with a signal can play only while someone is near and go back to
  the start when they leave.
- **In Hydra or p5 code:** `sensor.proximity`, `sensor.hand_x`, etc. `follow('near', 3)` gives
  the same reading smoothed, 3 s to rise and to fall (`follow('near', 0.5, 4)` rises in half a
  second and falls in four). The silhouette goes into Hydra with `s0.init({ src: silhouette })`.
  Everything also has a Spanish name (`sensor.cercania`, `rampa('cerca', 3)`, `silueta`), and
  both work in the same code.
- **In the scene by signal section:** moves to the next scene when a reading crosses a
  threshold.

In **sound**, **+ Track** adds audio (a file or a link) that plays from the editor. With a
signal, the reading sets its volume or its speed.

Camera, hands and silhouette use [MediaPipe](https://ai.google.dev/edge/mediapipe), which is
downloaded the first time you turn each one on. The editor has to stay visible: if it's
minimized, the browser slows it down and it stops sending readings.

## Saving and loading a session

- **↓ Save session:** downloads a `.json` with every scene, surface, code, link, and the images
  loaded in the scene currently on screen.
- **↑ Load session:** opens a saved session and **replaces** what's on screen. Videos, carousel
  and camera have to be loaded again by hand.

Everything is saved in the browser as you work, including the output settings.

## Shortcuts

| Action | Shortcut |
|---|---|
| Switch between edit and perform mode | **CTRL + SHIFT + H** or click ✦ |
| Run a surface's code | **CTRL + Enter** |
| Undo a point move or a color change | **CTRL + Z** |
| Move the whole surface | **M** + click and drag any point |
| Cancel drawing / stop playback / silence Hydra | **ESC** |
| Fullscreen on the output | double-click |

## Credits

MiniMapper was made with the groups of two labs at [CENTRO](https://centro.edu.mx/).

It uses:

- [Hydra](https://hydra.ojack.xyz/), by Olivia Jack
- [p5.js](https://p5js.org/), by the Processing Foundation
- [MediaPipe](https://ai.google.dev/edge/mediapipe), by Google

Developed with the assistance of Claude Code.

## License

The code is licensed under the [GNU AGPL 3.0 or later](LICENSE): you can use, study, modify and
share it, and whatever you build from it has to stay open under the same license, also if you
offer it as a web page. The documentation and the images in `assets/` are under
[CC BY-SA 4.0](LICENSES/CC-BY-SA-4.0.txt): with credit, and adaptations under the same license.
The per-file details are in `REUSE.toml`.

Hydra (AGPL-3.0), p5.js (LGPL-2.1) and MediaPipe (Apache-2.0) are loaded from a CDN, keep their
own licenses and are not included in this repository.
