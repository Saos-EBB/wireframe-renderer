🇬🇧 English · [🇩🇪 Deutsch](README.de.md)

# Wireframe Renderer

A 3D wireframe renderer on HTML5 Canvas in plain JavaScript, with no graphics library, plus the toolchain that turns meshes and CT scans into models it can draw. Built to understand how 3D graphics works from the ground up.

## The four lines

- **Why:** I wanted to understand 3D rendering instead of calling an engine. Starting point was Tsoding's video "One Formula That Demystifies 3D Graphics": the perspective divide `x/z, y/z`. The first version was essentially his code; everything after that is mine.
- **What I built:** rotation and projection math, mouse controls, depth shading, a cutaway plane, lazy model loading, and four tools that get real-world meshes into the renderer: OBJ and STL converters, a vertex-clustering decimator, and a CT-to-STL converter in pure Python.
- **The hard part:** real meshes have roughly twenty times more vertices than the renderer can draw (it handles about 40,000). The CT converter was the toughest piece: it uses marching tetrahedra instead of marching cubes (no ambiguous cases, no holes), downsamples with a maximum instead of a mean (a skull cap is only one or two voxels thick and an average tears holes in it), and finds boundary cells with bitmasks so that a series runs in 2-3 seconds in pure-Python stdlib instead of millions of loop iterations. The reasoning and the rejected alternatives are logged in [`docs/build-log.md`](docs/build-log.md).
- **Next:** the performance audit in [`docs/performance.md`](docs/performance.md) is written down but not built yet: typed arrays instead of per-vertex objects, and projecting each vertex once instead of once per edge. A CT demo model follows once its open-data source is documented.

Built with Claude Code as a helper. I decide, review and test.

## Features

- **Rotate:** hold the left mouse button and drag. Angles accumulate and are applied once per frame, not per mouse event.
- **Zoom:** mouse wheel. Edges behind the camera are discarded.
- **Cutaway:** hold the right button and scroll to move a cutting plane through the model and look inside. The thumb button or the `a` key switches the cut axis (x, y, z) and resets the cut. The plane lives in model coordinates and rotates with it.
- **Depth shading:** edges are colored in 16 steps by distance, near is bright, far is dark. The z-window comes from the real extent of the mesh.
- **Lazy model loading:** models load one at a time instead of all at once through static imports.

## Toolchain

Four scripts, configured by constants at the top of each file (no command-line arguments):

| Script | Does |
|---|---|
| `src/2model/obj2model.js` | `.obj` to model `.js` |
| `src/2model/stl2model.js` | `.stl` (binary and ASCII) to model `.js`, welds vertices |
| `src/2model/dcm2stl.py` | CT series (`.dcm`) to `.stl` by bone threshold (~300 HU), marching tetrahedra, pure Python stdlib |
| `src/cutInHalf.js` | `.stl` to a smaller `.stl` via vertex clustering (one knob: `GITTER`, the cell count along the longest axis) |

```
big.stl  ->  cutInHalf.js  ->  small.stl  ->  stl2model.js  ->  model.js
.dcm series  ->  dcm2stl.py  ->  big.stl  ->  continue as above
```

Limits, stated honestly: `dcm2stl` works on CT only (MR gray values are not calibrated, so a fixed threshold finds no bone), handles one series per folder, and rejects compressed DICOM transfer syntaxes.

## Tech stack

JavaScript (ES modules, Canvas 2D), Node.js for the converters, Python 3 (standard library only) for the CT converter. No runtime dependencies.

## Quick start

Browsers block ES modules over `file://`, so use a local server:

```bash
npx serve src
```

The demo uses the models in `src/modelle/`: my own hand-written models `saos` (default), `cube`, `pyramid` and `zyl` (cylinder), plus three Pochita meshes in different resolutions (`pochita10/30/64`, about 0.8 MB of model data in total). To switch, change the name in `src/renderer.js` at `importModel(...)`. The converters write into `src/modelle/` and register themselves in `src/modelle.js`; adjust the path constants at the top of each script first. A CT demo follows.

## Project structure

- `src/renderer.js`: renderer and mouse controls
- `src/modelle.js`: model name list and `importModel`
- `src/modelle/`: vertex/face data
- `src/2model/`, `src/cutInHalf.js`: the tools
- `docs/`: build log (one entry per commit), error log, performance audit. Older entries still use the former path `.idea/html5canvasAnimations/`.

## License and credits

- Code: [MIT](LICENSE), (c) 2026 Saos-EBB.
- The first version of `renderer.js` is based on Tsoding's code from [tsoding/formula](https://github.com/tsoding/formula) (MIT, (c) 2025 Alexey Kutepov); his license notice is in [`THIRD_PARTY.md`](THIRD_PARTY.md).
- Pochita models: fan art, Chainsaw Man © Tatsuki Fujimoto. Not covered by the MIT license.
