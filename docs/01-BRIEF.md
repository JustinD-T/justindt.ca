# 01. Brief

## What this is

A personal academic website for Justin Domagala-Tang, a physics and scientific computing undergraduate. The landing page is a live orbiting system on a gravity-deformed grid: bodies orbit a central body, the cursor bends the grid and tugs them, and visitors can throw comets. Clicking a body zooms into it and opens a section page with an animated object on the left and the content on the right.

The design is finished and approved. It exists as a single-file prototype in `reference/orbit-prototype.html`. Your job is to turn it into a maintainable site without changing how it looks or behaves.

## Goals, in priority order

1. **Behavioural and visual parity** with the prototype.
2. **Maintainability:** text, colours, bodies, and tuning live in clearly separated, commented files. Adding a research project, editing copy, or switching palettes never requires reading simulation code.
3. **All text from content files** compiled in at build time (see `03-CONTENT.md`).
4. **Readable without the canvas:** every section is a real, pre-rendered HTML page, so recruiters, search engines, and screen readers get the full text. The canvas is a progressive enhancement.
5. **Fast and accessible:** good Lighthouse scores, reduced-motion support, keyboard navigation.

## Stack

| Concern | Choice | Notes |
|---|---|---|
| Framework | Astro (latest stable) with TypeScript strict | Static output only (`output: "static"`) |
| Content | Astro content collections with Zod schemas | Files in `content/`; schema errors fail the build |
| Animation | Plain TypeScript + Canvas 2D | No framework inside the render loop |
| Styling | Plain CSS with custom properties | Variables generated from `design/tokens.json` |
| Fonts | Self-hosted woff2: Old Standard TT, Libre Franklin | Both SIL OFL; use `@fontsource` packages or vendored files |
| Tests | Playwright (screenshots, text coverage, interaction), Vitest (pure functions) | |
| Lint and format | ESLint + Prettier configured for tabs | |
| Hosting | Static host (Netlify, Cloudflare Pages, or GitHub Pages) | Owner chooses; keep the build host-agnostic |

Do not add other runtime dependencies without asking.

## Architecture

```
/
├─ CLAUDE.md
├─ content/                 all user-visible text (see 03-CONTENT.md)
├─ design/tokens.json       all colours, shading constants, font choices
├─ public/                  images/, files/ (CV PDF), fonts if vendored, og image
├─ reference/               the prototype; never shipped
├─ scripts/
│  └─ build-tokens.ts       tokens.json → src/styles/tokens.css (runs before dev and build)
├─ src/
│  ├─ config/
│  │  ├─ bodies.ts          the orbiting bodies: id, type, orbit radius, phase, mass, size, ink role, animation kind
│  │  ├─ physics.ts         every simulation constant from 02-SPEC.md, commented
│  │  ├─ layout.ts          grid cell sizes, breakpoints, camera and object sizing
│  │  └─ objects.ts         per-animation constants (particle counts, speeds, extents)
│  ├─ content/config.ts     Zod schemas for every content file
│  ├─ lib/content.ts        loads content once, exposes typed text to pages and to the canvas
│  ├─ styles/               tokens.css (generated), base.css, layout.css, panel.css
│  ├─ layouts/Base.astro    html shell, theme bootstrap, header, footer
│  ├─ components/           NameSlip, Nav, Footer, Panel, RecordTable, Readings, Figure, LogbookEntry, TouchSwitch
│  ├─ pages/                index, about, cv, logbook, research/[slug]
│  └─ sky/                  the canvas app
│     ├─ index.ts           boot, frame loop, wiring
│     ├─ projection.ts      world ↔ screen, zAt potential
│     ├─ sim.ts             bodies, springs, repulsion, separation
│     ├─ comets.ts          spawn, physics, lifetime, burn, drawing
│     ├─ grid.ts            layout of cells, knockouts, drawing
│     ├─ bodies-draw.ts     shading, ink circles, hover annotation
│     ├─ camera.ts          landing and zoom targets, easing
│     ├─ input.ts           pointer, touch switch, keyboard
│     ├─ router.ts          History API transitions between pages
│     ├─ theme.ts           dark default, toggle, token reads
│     └─ objects/           sphere.ts, meteors.ts, wind.ts, haze.ts, flybys.ts, satellites.ts
└─ tests/                   playwright and vitest suites
```

Data flow: content files → `lib/content.ts` → pages render HTML; the same typed content is serialized into a small JSON script tag that `sky/` reads for hover labels and hints. The canvas never contains string literals.

## Routing

Real URLs replace the prototype's `#hash` views:

| View | URL |
|---|---|
| Landing | `/` |
| About | `/about` |
| Research project | `/research/<file-name>` (e.g. `/research/meteors`) |
| CV | `/cv` |
| Logbook | `/logbook`, entries at `/logbook#<id>` |

Each URL is a fully rendered page whose HTML contains the panel content. With JavaScript, the canvas boots on every page: on `/` it shows the landing view; on a section URL it starts already zoomed into that body. Clicking a body or nav link uses the History API to transition in place (zoom and panel animation) without a page reload, and Back/Forward animate the reverse. Without JavaScript, links are ordinary page loads.

## Definition of "maintainable" for this project

- Editing any visible word: change one content file, rebuild.
- Changing a colour or switching palettes: edit `design/tokens.json`.
- Adding a research project: one new content file plus one entry in `src/config/bodies.ts`, no other code changes.
- Tuning motion: one named constant in `src/config/`.
