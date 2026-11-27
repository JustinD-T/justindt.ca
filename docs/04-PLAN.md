# 04. Plan

Work top to bottom. Tick each box when the task is done and verified. A milestone is finished only when every item under "Done when" is true. If something blocks you, stop and ask (see `CLAUDE.md` rule 7); do not skip ahead.

---

## M0. Project setup

- [x] M0.1 Create the Astro project (TypeScript strict, static output) in the repo root, keeping `CLAUDE.md`, `docs/`, `content/`, `design/`, and `reference/` in place.
- [x] M0.2 Configure ESLint and Prettier for tabs; add `npm run check` (types, lint, unit tests) and `npm run test:e2e` (Playwright).
- [x] M0.3 Install Playwright and Vitest; add one passing smoke test each.
- [x] M0.4 Self-host Old Standard TT (400, 700, 400 italic) and Libre Franklin (400, 500, 600) as woff2 with `font-display: swap`.
- [x] M0.5 Write the repo `README.md` with setup commands and the owner workflow from `03-CONTENT.md`.

**Done when:** `npm run dev`, `npm run build`, `npm run check`, and `npm run test:e2e` all succeed on a clean clone.

---

## M1. Faithful port (single page, behaviour first)

Goal: the landing page and section zooms behave exactly like the prototype, split into modules. Text and colours may still be temporary constants in this milestone only, but isolate them in one file (`src/sky/temp-text.ts`, `src/styles/temp-colors.css`) so M2 and M3 can delete them.

- [x] M1.1 Port `projection.ts`, `sim.ts`, `camera.ts` with all constants moved to `src/config/physics.ts`, `layout.ts`, and `bodies.ts`, matching `02-SPEC.md` sections 1 to 4 and 8.
- [x] M1.2 Port `grid.ts` including the cell-sizing algorithm, slip snapping, and knockouts (spec section 2).
- [x] M1.3 Port `bodies-draw.ts` (shading, ink ellipses, hover annotation) and `comets.ts` (spec sections 5 to 7).
- [x] M1.4 Port every section animation into `src/sky/objects/`, one file each, with constants in `src/config/objects.ts`.
- [x] M1.5 Port `input.ts` (mouse, touch, phone switch, pointer capture, cancel handling, keyboard) and `theme.ts`.
- [x] M1.6 Port the header, name slip, nav with dropdown, footer, hint, phone switch, and panel markup and CSS.
- [x] M1.7 Visual parity test: Playwright screenshots of the prototype and the port at 1440×900, 1280×800, and 390×844, in both themes, for the landing view (after the entry animation, with a fixed random seed and frozen time) and for each section. Add a test-only hook to freeze time and seed randomness in both builds. Diffs must be visually negligible; attach the screenshots to the commit.
- [x] M1.8 Interaction tests: hover shows the annotation; clicking a body opens its section; drag throws a comet; a comet touching the centre burns up; a comet resting on a body for 2 s burns up; clicking off the object exits; Escape exits; the phone switch only appears on phone viewports.

- [x] M1.9 Responsive layout (owner-delegated, added 2026-11-26): fix the layout issues listed in `docs/DECISIONS.md` ("Planned for M1.6") at phone, tablet, laptop, and wide sizes, log each deviation, and add geometric no-overlap tests across a sweep of viewport sizes. The phone landing parity case is retired once this lands; desktop parity must still pass.

**Done when:** every M1 test passes and side-by-side manual use of the prototype and the port feels identical (layout aside from the logged M1.9 deviations).

---

## M2. Design tokens and theming

- [x] M2.1 `scripts/build-tokens.ts` reads `design/tokens.json` and writes `src/styles/tokens.css`: light values on `:root` and `html.mode-light`, dark values on `html.mode-dark`, each colour as an `r, g, b` triplet variable (`--ink: 44, 19, 32`). Also emit the shading and `lightObjectInkMix` numbers as variables. Run it automatically before `dev` and `build`.
- [x] M2.2 Replace every temporary colour with token variables; delete `temp-colors.css`.
- [x] M2.3 Add a check (in `npm run check`) that fails if any hex, `rgb(`, `hsl(`, or named colour appears in `src/` outside `tokens.css`.
- [x] M2.4 Dark default with no flash (spec section 9); toggle stored under `orbit-theme`.
- [x] M2.5 Prove maintainability: switch `activePalette` to `baltic`, rebuild, screenshot, switch back. Document the steps in the README.

**Done when:** changing a value in `tokens.json` is the only way colours change, and the colour check passes.

---

## M3. Content pipeline

- [x] M3.1 Content collections and strict Zod schemas for every file in `content/` (see `03-CONTENT.md`).
- [x] M3.2 `lib/content.ts`: typed loader, body-to-content cross-check, and the `#sky-text` JSON for the canvas.
- [x] M3.3 Run-in paragraph rendering for markdown bodies; outputs sentence; figure prefix.
- [x] M3.4 Replace every temporary string; delete `temp-text.ts`.
- [x] M3.5 Text-coverage Playwright test and the component literal-text lint (see `03-CONTENT.md`), both in CI.
- [x] M3.6 TBA handling from `03-CONTENT.md`: TBA-aware schemas, plain-text rendering with the Coming-soon label, missing-file detection, `npm run tba` report, `TBA_STRICT` launch gate, and the internal link-check test.
- [x] M3.7 Prove maintainability: add a temporary fifth research file and body entry, confirm it appears in the dropdown, on the landing page, and as a page, then remove it.

**Done when:** the text-coverage test passes for every route, editing any word in `content/` changes it on the site after a rebuild, and the link check finds no dead internal links while TBA items show as "Coming soon".

---

## M4. Routing and pages

- [x] M4.1 Pages for `/`, `/about`, `/cv`, `/logbook`, and `/research/[slug]` (slug = file name), each server-rendering its full panel content.
- [x] M4.2 `router.ts`: intercept internal navigation, update the URL with the History API, and run the zoom and panel transitions in place; handle Back and Forward with the reverse transitions; direct visits to a section URL boot already zoomed in.
- [x] M4.3 `/logbook#<id>` highlights and scrolls to the entry; log bodies link there.
- [x] M4.4 Per-page `<title>` (title + `meta_title_suffix`), meta description, canonical URL, Open Graph and Twitter tags, a generated 1200×630 link-preview image of the landing view, favicons, `sitemap.xml`, and `robots.txt`.
- [x] M4.5 No-JavaScript check: every page is readable and navigable with JavaScript disabled.

**Done when:** every URL works on direct load, through in-page navigation, and with Back and Forward; the no-JS check passes.

---

## M5. Polish and robustness

- [x] M5.1 Reduced motion and hidden-tab pause (spec section 11).
- [x] M5.2 Recompute layout, knockouts, and grid on resize, orientation change, font load, and theme change.
- [x] M5.3 Keyboard and focus: Tab order, visible focus, Escape behaviour, the dropdown operable by keyboard.
- [x] M5.4 Figure images: lazy-loaded, sized, with alt text from the caption.
- [x] M5.5 Performance: frame time under 8 ms on a mid-range laptop at 1440×900; no layout reads inside the frame loop.

**Done when:** every item in the QA checklist below passes.

---

## M6. QA checklist

Run on Chrome, Firefox, and Safari desktop, and on iOS Safari and Android Chrome.

- [ ] Landing: bodies glide in from the edges and settle; no overlap at any time; cursor bends the grid and tugs bodies; hover slows time and shows the annotation.
- [ ] Grid: square cells; whole columns with no partial cells at the left and right edges; lines never cross the nav or footer text; the name slip edges sit on grid lines.
- [ ] Comets: throw, glance off bodies, burn on the centre, burn after about 2 s stuck, fixed 14 s life, no jump when the mouse moves after release, cleared on opening a section.
- [ ] Phones: Gravity/Comet switch visible only on phones; both modes work; footer hidden while a section is open; nothing overlaps the nav.
- [ ] Sections: 60/40 split on desktop; two columns at ≥ 1100 px; correct animation per section; drag rotates; clicking off the object exits; content matches `content/` exactly.
- [ ] Dropdown: opens on hover and tap; sits above the panel; swatch colours match each project.
- [ ] Theme: dark by default; toggle works and persists; light-mode animations clearly visible; no flash on load.
- [ ] Every URL loads directly; Back and Forward animate; no-JS pages readable.
- [ ] Lighthouse targets from spec section 11 met on `/` and one research page.
- [ ] No dead links: the link check passes, and every pending item shows as "Coming soon" rather than a broken link.
- [ ] `npm run check` and `npm run test:e2e` pass.

---

## M7. Deploy

- [ ] M7.1 Add the host configuration (owner picks Netlify, Cloudflare Pages, or GitHub Pages) with build on push to `main`.
- [ ] M7.2 Custom domain and HTTPS (owner supplies the domain).
- [ ] M7.3 Launch gate: run `npm run tba` and review the report with the owner. Either everything is filled in and `TBA_STRICT=1 npm run build` passes, or the owner explicitly approves launching with the listed items still marked "Coming soon".
- [ ] M7.4 Final README section: how to edit content, switch palettes, add a research project, and add a figure image.

**Done when:** the site is live on the owner's domain and the README covers all routine edits.

---

## Open items the owner must supply (do not invent these)

The full list lives in `content/to-be-added.md`. Never invent a URL, file, caption, or fact to fill a gap: leave the value as `TBA` (or empty for optional fields), let it render as "Coming soon", and mention it in your session summary. If you discover a new gap while building, add it to `to-be-added.md` under the right heading.

---

## Progress log

Add one dated line per session: what was finished, what is next, and any questions for the owner.

- 2026-11-26: **M0 complete.** Restructured the handoff into the repo root, ran `git init` on `main`, and recorded the owner's pre-M0 rulings in `docs/DECISIONS.md`. Astro 7 project (TypeScript strict, static, file-format pages), ESLint and Prettier with tabs, Vitest and Playwright with one smoke test each, self-hosted fonts (verified at exact weight and style, same origin, woff2), and the repo README. On a clean clone, `dev`, `build`, `check`, and `test:e2e` all pass. Notable: TypeScript pinned to ~6.0 (tool support); `npm test` uses a wrapper for a Windows lowercase-drive bug in Vitest. Next: M1.1 (projection, sim, camera, and config constants). Responsive fixes planned for M1.6 are listed in DECISIONS.md. No open questions.
- 2026-11-26: **M1 complete (M1.1–M1.9).** The canvas app is ported into `src/sky/` with every constant in `src/config/`. All 54 parity cases (3 viewports × 2 themes × landing + 8 sections) were pixel-identical to the prototype before M1.9, and the 36 desktop cases still are. Interaction tests cover hover, click, throw, both burn-ups, click-off, drag-rotate, Escape, and the phone switch. M1.9 (owner-delegated responsive layout) added fixes L1–L9 (`docs/DECISIONS.md`), verified by a geometric suite over 20 sizes from 320 to 2560 px that fails on the pre-M1.9 code. Totals: 35 unit tests and 112 e2e tests passing. Open for the owner to review: the phone header is now a full-width band (L1). Next: M2 (design tokens and theming). Note for M3: the nav's aria-label ("Sections") comes from the prototype and has no key in `content/site.md` yet; it will need a `nav_label` key.
- 2026-11-26: **M2 complete.** `npm run tokens` generates `src/styles/tokens.css` from `design/tokens.json`: colours as r, g, b triplets by mode, shading numbers, and font stacks, with validation naming the palette, mode, and role. It runs before dev, build, and check, and the dev server regenerates it on save. Every colour, shading number, and font stack in CSS and the canvas now comes from the tokens; `temp-colors.css` is gone. `npm run colors` (part of check) rejects colour literals in `src/`. Dark is the default with no flash: a head script applies a stored light choice, and the toggle label switches in CSS. Switching to baltic changed everything and switching back restored pixel parity. Totals: 45 unit and 115 e2e tests passing; the 36 desktop parity cases are still pixel-identical. Owner content edits in `content/about.md` and `content/cv.md` were left uncommitted for the owner. One about.md line (`value: CGPA: 3.73, ...`) needs quotes to be valid YAML before M3 reads it. Next: M3 (content pipeline).
- 2026-11-26: **M3 complete.** Every visible word now comes from `content/` through strict schemas (`src/content.config.ts`) and one loader (`src/lib/content.ts`) that cross-checks `bodies.ts`. `temp-text.ts` is gone. `## Heading` paragraphs render as run-ins. The text-coverage test covers every view, both themes, desktop and phone, and `npm run text-lint` (Astro's parser) blocks hard-coded component text; both were verified to catch injected strings. TBA handling covers the "Coming soon" rendering, missing-file detection, `npm run tba`, the `TBA_STRICT=1` gate, and an internal link crawl. M3.7 proved a new research project needs one content file plus one `bodies.ts` line. Owner requests done along the way: photography URL set; an optional full-report PDF per research project (hidden until set); the CV lede's "my CV" links down to the download sentence. Added `GUIDE.md`, a one-page owner guide (edit text, add objects, change colours). Totals: 50 unit and 123 e2e tests passing. Parity now masks section panels, because the owner edits that text. Still pending (`npm run tba`): the CV PDF, figure photos and captions, and the optional research PDFs. Next: M4 (real URLs and pages).
- 2026-11-26: **M4 complete (M4.1–M4.5).** Every view is a real, server-rendered page: `/`, `/about`, `/cv`, `/logbook`, and `/research/<file name>`. `src/sky/router.ts` navigates in place with the History API. It fetches and swaps the page's panel article and head tags, runs the zoom, and reverses it on Back and Forward. A failed fetch falls back to a normal page load. Section URLs load already zoomed, with no glide or fade (owner ruling). `/logbook#<id>` underlines and scrolls to the entry, log bodies link there, and `/logbook` underlines nothing. Each page has its own title, description, and Open Graph and Twitter tags. Also added: a generated 1200×630 preview (`npm run og`), a token-built favicon with PNG and ICO icons, `sitemap.xml`, and `robots.txt`. With JavaScript off, every page reads as a plain scrolling document and can be navigated (`src/styles/nojs.css`). The CV jump link is a plain `#pdf` link that also scrolls smoothly with script. Totals: 68 unit and 179 e2e tests passing; the 36 desktop parity cases are still pixel-identical. New gap: the domain, now `site_url: TBA` in `content/site.md`, so canonical links, `og:url`, and the preview image tag wait for it. For the owner to review: the favicon (a new graphic), the preview image, and the no-JS layout. Next: M5 (polish and robustness).
- 2026-11-26: **Domain set; M5 tasks complete (M5.1–M5.5).** The owner gave the domain (`justindt.ca`, now `site_url`) and chose GitHub Pages, which they will configure themselves, so canonical links, preview image tags and the sitemap are live. M5.1: reduced motion (no glide, idle time 0.4, no auto-rotation, comets off with their hint and phone switch hidden) and a frame loop that stops in hidden tabs. M5.2: layout also re-runs on orientation change and late font loads, and phone touch mode follows the viewport. M5.3: the closed panel is inert, focus moves to the new section's heading after in-place navigation, and the Research dropdown is a keyboard-operable disclosure. M5.4: figure images carry their intrinsic width and height. M5.5: frames measured at p95 2.8–5.8 ms (budget 8 ms) with no layout reads in the loop, enforced by a perf test. Totals: 72 unit and 196 e2e tests passing; the 36 desktop parity cases are still pixel-identical. M5's "Done when" is the M6 QA checklist, which needs real Chrome, Firefox and Safari, iOS and Android devices, and Lighthouse runs: next, with the owner. M7 note: GitHub Pages needs a `public/CNAME` containing `justindt.ca` and a Pages workflow (owner handling).
