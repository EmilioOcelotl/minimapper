**English** · [Español](README.es.md)

# Examples

![The nine steps of MiniMapper as a freeform shape: open, draw, calibrate, choose a source, change the texture, open output, adjust on the wall, make it react, save](../assets/img/minimapper-pasos-en.png)

Five sessions that follow the nine steps of MiniMapper. Each one starts at a step and leaves
something for you to change. To open one, download the `.json` and use **↑ Load session**:
it replaces what is on screen, so save yours first.

| Session | Steps | What is in it | What to do |
|---|---|---|---|
| [01-calibrate](01-calibrate.json) | 2 · 3 | a quad and a freeform shape on the grid | drag the corners until the grid sits on your surface |
| [02-sources](02-sources.json) | 4 | an image, a Giphy video, a p5 sketch and an empty grid | give the fourth surface a source of your own |
| [03-texture](03-texture.json) | 5 | three Hydra surfaces, two scenes in a loop | change `osc(40)` to `osc(10)` and press CTRL+Enter |
| [04-two-projectors](04-two-projectors.json) | 6 · 7 | two outputs, one surface each, half a texture each | open outputs A and B and line up the seam on the wall |
| [05-react](05-react.json) | 8 | Hydra that follows proximity, and a video that shows up when someone comes close | turn on the camera in the Interaction tab |

Step 9 is the way back: **↓ Save session** gives you a file like these.

- **02** and **05** load their images and videos from Giphy and Wikimedia, so they need the
  network.
- **04** sets two outputs at 1920×1080. Change the resolution in the Outputs tab to match your
  projectors.
- **05** stays dark on the right until the camera sees a face. Without a camera, use the mouse
  pad in the Interaction tab: choose `x` as the video's signal and write `follow('x')` in Hydra.

The image in 02 is *The Great Wave off Kanagawa* by Hokusai (public domain, from Wikimedia
Commons).
