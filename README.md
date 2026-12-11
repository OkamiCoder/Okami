# OkamiCoder

A bilingual Web and CLI developer portfolio built with React, TypeScript, Vite, Three.js, SCSS, and GSAP.

## Run locally

Use Node.js 20.19+ or 22.12+.

```sh
npm install
npm run dev
```

Run `npm run build` to type-check and build into `dist/`, then `npm run preview` to serve the production build locally.

## Project structure

```
src/
  components/   React views, hero artwork, and the Three.js sculpture
  hooks/        Entrance animation hook
  i18n/         English and Russian copy
  lib/          Native motion fallback
  styles/       SCSS partials
  main.tsx      App entry point
public/assets/  Fonts, SVG artwork, and portfolio images
```

The hero greeting uses JetBrains Mono in both the HTML fallback and the extruded 3D text; `public/assets/hero-type.json` holds the glyph outlines for the latter.

## Portfolio images

The profile uses `public/assets/okami.jpg` with a grayscale treatment. Drop `banner.png`, `project-notes.png`, `project-githubgraph.png`, and `project-colorextract.png` into `public/assets/` to replace the built-in artwork. TikTok and Discord URLs are placeholders in `src/components/App.tsx`.

The hero uses Three.js directly. The greeting has a styled HTML fallback for devices without WebGL. Language and theme are stored in the browser. Motion respects the system's reduced-motion setting.
