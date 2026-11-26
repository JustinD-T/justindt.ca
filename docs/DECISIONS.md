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

## Layout deviations from the prototype

(None yet. Added as M1.6 and later fix responsive issues.)
