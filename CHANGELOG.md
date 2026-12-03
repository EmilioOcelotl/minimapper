**English** · [Español](CHANGELOG.es.md)

# Changelog

## 1.0.0 — unreleased

The first numbered version: what MiniMapper does after two semesters in the classroom.

**Surfaces**
- Quads as curved patches: red corners go on the surface, yellow handles bend the edges.
  Freeform shapes, one click per point. M + click moves a whole surface; CTRL+Z undoes.
- Every new surface starts as a calibration grid.

**Sources**, one per surface: Hydra (four outputs, o0–o3), video and image from a file or a
link, camera, screen grab, an image carousel that advances with a clap, and a p5 sketch.
Links from Giphy, Dropbox and similar sites are translated to the file; YouTube and the like
say why they can't be used.

**Each surface** has level, saturation and tint, and can show only part of its source (left
or right half).

**Scenes**, each with its duration, played once, in a loop or at random.

**Outputs**
- *Open output* puts the image in another window for the projector, and it follows the
  editor as you work. Double click: full screen.
- Two outputs side by side, at 1280×800 or 1920×1080, as one canvas. Hydra keeps the same
  clock in both, and each output has its own color correction and test patterns.

**Interaction**
- Mouse, camera (proximity, motion), hands, silhouette and microphone give readings from 0 to
  1. They drive a surface's level, saturation or tint, play a video, change scenes, and set
  the volume or speed of a sound track.
- In Hydra: `sensor.proximity`, `follow('proximity', 2)` and the silhouette as a source.
  Camera and hands run in the browser; nothing is recorded or sent anywhere.

**Sessions** save themselves in the browser, and *Save session* downloads a `.json` to take
elsewhere.

**Also**
- Interface in English and Spanish.
- Five example sessions, opened from the welcome or with `?example=`.
- Works offline once loaded, when served.
- `fuentes.js`, a library to use your own files and Giphy links in the Hydra editor.
- Code under AGPL-3.0-or-later; documentation and images under CC BY-SA 4.0.

**Known limits**
- Files loaded from disk don't survive a reload: load them again, or use a link.
- With two outputs, Hydra feedback, random numbers, counters and videos are not in sync
  between projectors. Write counters with `time`.
- Connecting a projector on Windows can make the browser drop the graphics: the work is saved
  and a reload brings it back.
