# Decisions log

Owner rulings and agent reasoning that are not obvious from the code. Newest last. Each entry: date, what was decided, why, and who decided.

## 2026-11-26: before M0 (owner approved)

1. **Repo layout.** The handoff package arrived inside `docs/` (so the plan lived at `docs/docs/`). Moved everything up so the repo root holds `CLAUDE.md`, `content/`, `design/`, `reference/`, and `docs/01–04`. Deleted `docs/to-be-added.md`, which was byte-identical to `content/to-be-added.md`. The handoff README is kept as `docs/HANDOFF.md`; the root `README.md` is the repo README (M0.5).
2. **Tooling.** Owner left package choice to the agent: `astro`, `@astrojs/check`, `typescript`, `@fontsource/old-standard-tt`, `@fontsource/libre-franklin`, `eslint`, `typescript-eslint`, `eslint-plugin-astro`, `prettier`, `prettier-plugin-astro`, `vitest`, `@playwright/test`. `scripts/build-tokens.ts` runs with Node's built-in type stripping (Node ≥ 22.18), so no `tsx`.
3. **Spec vs prototype conflicts:**
   - Panel below 1100 px: record table **first**, then lede, paragraphs, figure (spec wins; the prototype put it last).
   - Light-mode haze sprite: ink mixed toward `ink` by **0.4** (prototype wins over the spec's 0.6). Stored as its own constant, separate from `lightObjectInkMix`.
   - Phone header: top padding **16 px**, tagline **12 px** (prototype wins).
   - Grid rows: the prototype formula, `y0 = off − 4c`, `rows = ceil((H − off)/c) + 8` (about 4 rows past the bottom, not 8).
   - `/logbook` with no hash: zoom into the Skylark body with the satellites animation and underline **no** entry. Entries without a body (`#soph`, `#hack`) zoom into the same body with the plain sphere, as the prototype does.
   - Direct load of a section URL: no entry glide (bodies start on their orbits), camera starts zoomed in, panel visible immediately, name slip and nav shown without the fade.
4. **No-JS.** Hidden-until-ready styles (slip and nav fade-in, panel transitions) apply only under `html.js`, which an inline script sets, so pages read fine without JavaScript.
5. **Responsive layout is delegated to the agent** and the owner called it "very important". The owner saw prototype screenshots where the phone name slip looked wrong (a tall, mostly empty slip whose bottom snaps a whole grid cell below the text) and where wide-screen sections looked overlapped (the open Research menu covering the record table). The agent may change layout at any screen size to fix such issues. Physics, motion constants, and colours stay frozen. Every layout deviation from the prototype is logged below under "Layout deviations".
6. **Test hooks.** Screenshot parity freezes time and seeds randomness by injecting an init script from Playwright, so `reference/orbit-prototype.html` stays byte-identical.
7. **Text coverage.** Some visible lines are compositions of content strings (caption prefix + caption, "Outputs." + joined outputs, title + suffix). The coverage test checks each line by peeling off known content fragments and allowed joining punctuation, not by literal line match.
8. **Empty readings.** `readings: []` hides the readings table instead of drawing empty rules.

## 2026-11-26: M0 tooling notes (agent)

- **TypeScript is pinned to `~6.0`.** TypeScript 7 is out, but `@astrojs/check` supports only ^5 or ^6 and `typescript-eslint` only below 6.1. Revisit when both support 7.
- **`npm test` goes through `scripts/vitest.mjs`.** On Windows, a shell that starts in `c:\…` (lowercase drive letter, which Git Bash and VS Code's terminal often do) makes Vitest load two copies of itself, and every test fails with "failed to find the current suite". Pinning `root` in the config or calling `chdir` did not help. Re-launching from the upper-case path does. On other platforms the wrapper just passes arguments through.
- **E2E runs against `astro build` + `astro preview` on port 4322**, never the dev server, so tests see what ships, and a dev server left on 4321 doesn't interfere.
- **Font smoke test checks exact weight and style.** A first version passed even with the 700 weight removed, because browsers fall back to the nearest weight. The test now requires a loaded `@font-face` with the exact weight and style, and I confirmed it fails when a weight is missing.
- **Libre Franklin italic is not loaded.** The prototype loaded only the upright weights, so the logbook role line used synthesized italic. Kept that way for parity.
- **Glyph coverage.** Neither font has U+2083 (₃, in "CH₃CN") or U+2192 (→, in the contrail readings). Google Fonts, which the prototype used, has the same subsets, so those glyphs fall back to Georgia or Arial in both. Parity is unchanged; listed here in case a mixed-font glyph is ever noticed.
- **Pages build as files** (`build.format: "file"`, `trailingSlash: "never"`), so `/about` resolves to `about.html` on Netlify, Cloudflare Pages, and GitHub Pages without redirects.

## 2026-11-26: M1 design (agent)

- **Shape of the port.** All simulation state lives in one `Sky` object (`src/sky/types.ts`). Modules are mostly functions of `(sky, …)`, so physics and projection can be unit-tested without a DOM. Order of operations inside a frame and inside `step()` is copied exactly from the prototype, because results depend on it: comets update between body acceleration and body integration, and draw functions mutate state such as trails and the meteor list.
- **Two extra config files** beyond the brief's four: `src/config/render.ts` (draw-only numbers: alphas, line widths, annotation geometry) and `src/config/interaction.ts` (pointer thresholds, delays, rotation rates). They keep `physics.ts` purely about simulation.
- **Implicit canvas state made explicit.** The prototype never sets the line width for the hover leader line (it inherits 1.3 from the hovered body's ring) or for the aim line (it inherits 1 from the last research ring). The port sets those values explicitly, giving identical pixels.
- **Random-number order is preserved.** Section objects are built in the prototype's order (wind, haze, flybys) using the same `Math.random` call order, so a seeded run produces identical scenes in both builds. This is what makes the M1.7 parity test exact.
- **M1 navigation still uses `#hash`**, as the prototype does. Every section panel is pre-rendered into the page by Astro components and shown or hidden; M4 replaces this with real URLs and `router.ts`. Nav items are already `<a>` elements styled like the prototype's buttons, so M4 only changes their `href`.
- **Parity test method (M1.7).** A Playwright init script, injected into both builds, replaces `performance.now` and `requestAnimationFrame` with a manual clock and makes `Math.random` seeded. CSS transitions are disabled while screenshots are taken. Google Fonts requests from the prototype are answered with the same `@fontsource` files, so the test runs offline and both builds render identical glyphs. Screenshots are compared with `pixelmatch` (a test-only dependency).
- **Spec change inside M1.** Below 1100 px the record table comes first (owner ruling). That changes the phone panel, so phone section parity shots mask the panel.
- **Responsive fixes are a separate step (M1.9)**, after parity passes. This proves the faithful port first, then changes layout as a logged deviation. Once M1.9 lands, the phone landing parity case is retired (moving the slip changes the landing scale by design) and replaced with geometric no-overlap tests across many viewport sizes.

## Layout deviations from the prototype

(None implemented yet. Each fix is logged here when it lands.)

### Planned for M1.6, from the pre-M0 screenshots (1440×900, 1024×768, 390×844)

Root causes found so far, to fix during the port. Each will be checked with screenshots at phone (360, 390, 430 wide), tablet (768, 1024), laptop (1280, 1440), and wide (1920+), in both themes.

1. **Panel collides with the name slip at mid widths.** The panel's top is a fixed 78 px, but the slip's bottom snaps to a grid line: 101 px at 1440×900 and about 104 px at 1024×768. At 1024 the panel starts at 40vw + 8 = 418 px while the slip reaches 512 px, so the tagline sits on top of the panel. This is the "overlapped text" in wide-screen sections. Plan: put the panel's top below the slip's measured bottom (plus a gap), and its left edge past the slip whenever the two would overlap.
2. **Research menu stays open over the panel.** On hover devices, CSS `:hover` keeps the menu open after an item is chosen because the pointer hasn't moved, so it covers the record table. Plan: close it on selection and suppress hover-open until the pointer leaves the dropdown.
3. **Phone name slip is too tall and uneven.** At 390 px the tagline wraps to 5 lines and the slip's bottom snaps to the next whole 34 px grid cell, leaving up to a cell of empty panel colour below the text. The slip's right edge also runs into the nav. Plan: tighten how the tagline wraps and fits beside the nav, and snap the bottom to the nearest grid line that still clears the text, not always the next one down.
4. **Phone sections: object hidden behind the slip.** The section object is centred at 0.25 H (211 px at 844 high), but the slip ends near 156 px and the object's extent reaches above that. Plan: centre the object in the band between the slip's bottom and the bottom sheet's top.
5. **Phone footer wraps to two rows** and the touch switch sits close above it. Check that the hint, switch, and footer never overlap at 360 px wide.
