# Justin Domagala-Tang: personal site

A static personal academic site. The landing page is a live orbiting system on a gravity-bent grid; clicking a body zooms into it and opens that section. Built with [Astro](https://astro.build) and plain TypeScript on a Canvas 2D, ported from the approved prototype in `reference/orbit-prototype.html`.

## Editing the site (owner workflow)

**Start with [GUIDE.md](GUIDE.md):** a one-page guide to editing text, adding objects, and changing colours.

Every word on the site lives in `content/`. Colours live in `design/tokens.json`. You never need to open `src/` for routine edits.

1. Edit a file in `content/` (see `content/README.md` for what each file controls).
2. Run `npm run dev` and open <http://localhost:4321> to preview, or push to trigger the host's build.
3. If the build fails, the error names the file and field to fix.

Anything not ready yet (a link, the CV PDF, a photo) stays `TBA` and shows as "Coming soon"; `content/to-be-added.md` lists every pending item and where it goes.

## Setup

Requires Node.js 24.16 or later (`.nvmrc` pins 24).

```sh
npm ci                      # install exact dependency versions
npm run test:e2e:install    # one-time: download the Chromium build Playwright uses (about 150 MB)
```

## Commands

| Command            | What it does                                                                 |
| ------------------ | ---------------------------------------------------------------------------- |
| `npm run dev`      | Dev server with live reload at <http://localhost:4321>                       |
| `npm run build`    | Production build into `dist/`                                                |
| `npm run preview`  | Serve the production build locally                                           |
| `npm run check`    | Type check, lint, formatting check, and unit tests; run before every commit  |
| `npm test`         | Unit tests only (Vitest); `npm test -- --watch` to keep running              |
| `npm run test:e2e` | Build, serve, and run the browser tests (Playwright)                         |
| `npm run format`   | Rewrite code files with the project formatting (tabs)                        |
| `npm run tba`      | List everything still marked TBA or missing (see `content/to-be-added.md`)   |
| `npm run og`       | Build, then regenerate the link-preview image and PNG/ICO icons in `public/` |

`content/`, `design/`, `docs/`, and `reference/` are never reformatted, so their comments and alignment stay as written.

## Where things are

| Path                                    | Purpose                                                                  |
| --------------------------------------- | ------------------------------------------------------------------------ |
| `content/`                              | All visible text                                                         |
| `design/tokens.json`                    | All colours, shading constants, font choices                             |
| `src/`                                  | Site code: pages, layout, styles, and the canvas app in `src/sky/`       |
| `tests/unit/`, `tests/e2e/`             | Vitest and Playwright suites                                             |
| `reference/orbit-prototype.html`        | The approved prototype; never shipped, never edited                      |
| `docs/01-BRIEF.md` to `docs/04-PLAN.md` | Brief, behaviour spec, content pipeline, milestone plan and progress log |
| `docs/DECISIONS.md`                     | Owner rulings and the reasons behind non-obvious choices                 |
| `CLAUDE.md`                             | Rules for the coding agent                                               |

## Changing colours

Every colour on the site, in the page and in the animation, comes from `design/tokens.json`. Nothing in `src/` contains a colour; `npm run check` fails if one sneaks in.

- **Tweak a colour:** edit its value (for example `palettes.violet.dark.wmg`) and save. With `npm run dev` running, the page updates immediately; otherwise `npm run build` picks it up.
- **Switch palettes:** set `activePalette` to `"baltic"` or `"khaki"` and save. To go back, set it to `"violet"`. As the note in `tokens.json` says, those two palettes predate the final tuning of the bodies and research inks, so check them in both modes before using one.
- **Make a new palette:** copy a palette block, give it a new name, fill in every role for both `light` and `dark`, and point `activePalette` at it.
- **If something is missing,** the build stops with a message naming the palette, mode and role, for example `palettes.violet.dark.pha is missing`.

Screenshots of the site in the `baltic` palette, taken to prove the switch works, are in `docs/palettes/`.

More sections (adding a research project, adding a figure image, deploying) are added as those features land.
