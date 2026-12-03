# Laminate

Turn any image into a multi-color layered 3D relief (HueForge-style). Browser-based: auto color detection, frames, live 3D preview, and 3MF/STL export.

**Try it online: https://murilllin.github.io/Laminate/**

![Laminate 3D preview](docs/screenshot-3d.png)

## What it does

Laminate converts a picture into a flat relief for FDM 3D printers. Each area's height comes from its brightness, and switching filament at specific layers stacks translucent colors into a full image. A single-nozzle printer is enough: you only pause and swap filament at the listed heights.

- **Automatic color detection.** Picks the main colors of your image and calculates the layer where each filament should start.
- **Preset palettes.** Reds and pinks, black and white, classic, sunset, ocean. Every color, name, start height and opacity is editable.
- **Card-style frame.** Optional raised border with rounded corners.
- **Inverted relief.** Make dark areas stick out instead of light ones.
- **Live preview.** 2D color simulation and an interactive 3D view, with a slider to watch the print layer by layer.
- **One-click export.** A zip with:
  - `name.3mf`, with the filament changes already included
  - `name.stl`
  - print instructions in English and Spanish
  - a PNG preview
- **English and Spanish interface.**
- **No install, no server.** Everything runs in your browser; your image never leaves your computer.

![Laminate interface](docs/screenshot.png)

## Use it online

Laminate runs in your browser, with nothing to install:

**https://murilllin.github.io/Laminate/**

It works on computers and phones. Your image stays on your device and is never uploaded.

## How to use

1. Open the online link above, or download this repository and open `index.html` in a modern browser (Chrome, Edge or Firefox).
2. Drop, choose or paste (Ctrl+V) an image. Laminate detects its colors automatically.
3. Adjust size, layer height, base, max height, smoothing and frame.
4. Swap the detected colors for filaments you actually own.
5. Download the zip and open the 3MF in your slicer (Creality Print, OrcaSlicer, Bambu Studio, PrusaSlicer).

An internet connection is needed to load three.js and JSZip from a CDN.

## Printing tips

- Layer height: use the one chosen in the app (0.20 mm by default), first layer included.
- Infill: **100%**. No supports. PLA works best.
- Add a filament change (M600) or pause at each height listed in the instructions. The heights are the slicer layers where each new color **starts**.
- Color simulation is approximate: real results depend on how translucent each brand of filament is.

## Limitations

- Colors are stacked by height, so they are ordered by brightness, not by region. Two colors with the same brightness but different hue (for example green eyes on pink skin) cannot be separated.
- Low-resolution images give less detail. 1500 px wide or more works best.
- Very high detail on large sizes produces heavy files (tens of MB).

## Project files

```
index.html        Page structure
css/style.css     Colors, fonts and layout
js/core.js        Shared helpers, presets and app state
js/i18n.js        Spanish and English text
js/palette.js     Filament list and start heights
js/image.js       Image loading, color detection and height grid
js/preview.js     2D and 3D previews
js/mesh.js        Mesh, STL, 3MF and instructions
js/app.js         Main loop, settings and the download button
```

No build step and no install. The scripts are plain files loaded in order, so the app also works when `index.html` is opened directly from a folder.

## Built with

- [three.js](https://threejs.org/) for the 3D preview
- [JSZip](https://stuk.github.io/jszip/) for 3MF and zip packaging

## License

MIT — see [LICENSE](LICENSE).
