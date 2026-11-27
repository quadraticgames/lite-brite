# Brite-Lite!

A light-peg art board you play in the browser. Pick a color, click or tap a peg to light it up, and drag to paint whole rows at once. Click a lit peg again to turn it off.

- **Play it:** [brite-lite.quadraticgames.com](https://brite-lite.quadraticgames.com)
- **itch.io:** [quadraticgames.itch.io/brite-lite](https://quadraticgames.itch.io/brite-lite)

Brite-Lite is part of a series of games that revisit toys from the '70s and '80s. See also [HydroHoops '76](https://quadraticgames.itch.io/hydrohoops-76).

## Features

- A 31 × 20 peg board with nine glowing colors and a custom color picker
- Paint, erase and undo (one undo step per stroke)
- A text tool that spells out words in pegs, centered on the board
- Stencil guides: heart, spaceship, robot, house and sailboat
- Export your picture as a PNG
- Works with a mouse, touchscreen or pen
- Scales to fit any window, including fullscreen and phones (colors and tools stack above and below the board in portrait)

## Running locally

Requires Node.js 18 or later.

```sh
npm install
npm run dev
```

Then open http://localhost:8080.

The stencil creator at `/stencil-creator` (linked in the footer) only works when you run the app locally.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server |
| `npm run build` | Build the website into `dist/` |
| `npm start` | Serve `dist/` with `server.js` (used by Railway) |
| `npm run build:itch` | Build the itch.io version into `dist-itch/` |
| `npm run lint` | Run ESLint |

## Deploying

### Railway

The site deploys from `main` automatically. `railway.json` tells Railway to run `npm run build`, then `npm start`. `server.js` is a small static server with no dependencies. It serves `dist/`, caches the hashed assets, and sends unknown paths to `index.html` so client-side routes like `/stencil-creator` work when loaded directly.

`package.json` pins npm with the `packageManager` field so Railway doesn't build with Bun because of the old `bun.lockb` file.

### itch.io

itch.io serves HTML games from a subfolder inside an iframe, so the itch.io build is a little different:

- It uses relative asset paths (`base: "./"` in `vite.config.ts`).
- It uses hash routing instead of URL paths.
- It hides the stencil creator link.

To publish an update:

1. Run `npm run build:itch`.
2. Zip the **contents** of `dist-itch/`, so `index.html` is at the top level of the zip.
3. On the itch.io edit page, replace the old upload with the new zip and tick "This file will be played in the browser."

The itch.io page uses "Click to launch in fullscreen" for its embed.

## Project structure

```
src/
  pages/Index.tsx               Page layout, title and About dialog
  components/
    LiteBriteBoard.tsx          Board state, pointer input, undo, export
    Peg.tsx                     A single peg
    ColorPalette.tsx            Preset colors and the custom color picker
    ToolBar.tsx                 Paint, erase, text, undo, clear, export
    StencilSelector.tsx         Stencil buttons
    FitToScreen.tsx             Scales the app to fit the window
    FullscreenButton.tsx        Top-right fullscreen toggle
    StencilCreator.tsx          Local-only stencil editor
  lib/
    constants.ts                Colors, board size, tools and stencil patterns
    textToPegs.ts               Peg letter shapes and centered text layout
public/                         Sounds, icons and the link-preview image
server.js                       Static server for Railway
railway.json                    Railway build and deploy settings
```

## Built with

React, TypeScript, Vite, Tailwind CSS and shadcn/ui.

## About

Brite-Lite! is an independent fan project by [Quadratic Games](https://quadraticgames.com). It is not affiliated with or endorsed by Hasbro, which owns the Lite-Brite trademark.
