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

## 2026-11-26: M2 notes (agent)

- **Font stacks come from the tokens too.** `tokens.json` holds the font choices, so the generator emits `--font-display` and `--font-text` (family plus fallback), and both CSS and the canvas annotation use them. The prototype's extra fallbacks (Bodoni 72, Didot, Franklin Gothic) are dropped; they only mattered if the self-hosted fonts failed to load. Changing a family in `tokens.json` also requires changing the `@fontsource` imports in `src/styles/fonts.css`.
- **White and black shading endpoints** (highlight toward white, rim toward black, as the token names say) are emitted by the generator as `--shade-toward-light` and `--shade-toward-dark`, so no colour value, not even 255,255,255, lives in `src/`.
- **Colour roles derive from `src/config/bodies.ts`.** Both the generator (which validates that every body ink has a colour) and `theme.ts` (which reads them) use the body list, so adding a research project needs no edit to theme code.
- **No-flash toggle label.** The button contains both labels and CSS shows the right one, rather than JavaScript swapping the text after load. The theme toggle re-runs layout, so the grid knockout follows the label's width.
- **Colour check scope.** It flags hex colours, colour functions whose first argument isn't `var(` or a template substitution, named colours in CSS values and in canvas/DOM style assignments, raw triplet strings, and hand-written triplet variables. Font stacks are exempt. Its unit tests show it would have caught the M1 temporary palette.

## 2026-11-26: M3 notes (agent)

- **Content config path.** Astro 5+ reads collections from `src/content.config.ts`, not the brief's `src/content/config.ts`. Zod 4 comes from `astro/zod`.
- **Markdown processor.** Astro 7's default Markdown processor (Sätteri) does not run remark plugins, so `@astrojs/markdown-remark` (Astro's own package) is installed for the run-in plugin.
- **Lint uses Astro's parser.** `npm run text-lint` walks the template AST from `@astrojs/compiler-rs`, so literal text is found even inside `{…}` expressions, without false hits on code.
- **Parity masks section panels from M3.** The owner now edits panel text, so pixel parity covers the canvas, header, footer, and landing view; the panel's words are covered by the text-coverage test and its geometry by the layout suite.
- **`nav_label` added to `content/site.md`.** The nav's screen-reader name ("Sections", from the prototype) had no content key.
- **M3.7 proof.** Added `content/research/zz-temporary.md` (body `tmp`, order 5) and one `bodies.ts` line (reusing the `pha` ink, orbit 300). With no other change, the project appeared fifth in the dropdown, as an eleventh body with its own hover label, and as its own section; all 86 desktop e2e tests and the unit tests passed. Then both were removed and the tree matched HEAD again.
- **A new body with a new colour** also needs its ink in `design/tokens.json` (both modes) and the ink name added to `InkRole` in `bodies.ts`. The token build names anything missing.

## 2026-11-26: owner-approved scope additions (requested by the owner during M3)

These are not in the original spec. The owner asked for them, so they are in scope; keep them working.

1. **Full-report PDF per research project.** Each `content/research/*.md` has `pdf:` (empty hides the line; `TBA` or a missing file shows "Coming soon"; a real file in `public/files/research/` becomes a link) and `pdf_link_text:` ("Full report (PDF)"). It renders after the Outputs sentence. Answers given: research projects only (not About, CV, or logbook); hidden until set; link text "Full report (PDF)". The four files are listed in `content/to-be-added.md`.
2. **CV lede jump link.** `content/cv.md` has `lede_link_text: my CV`. Those words in the lede link to the CV's PDF sentence (`<p id="pdf">`), and the schema checks they appear in the lede. Until M4 the link is intercepted in `src/sky/sections.ts` (`a[data-jump]`) and scrolls the panel, because changing the `#hash` would close the section. **M4:** on the real `/cv` page this should be a plain `#pdf` fragment link that also works without JavaScript; keep the smooth panel scroll when JavaScript is on.
3. **Photography URL** set to https://www.justindtphoto.com/ by the owner.
4. **`GUIDE.md`**: a one-page owner guide (edit text, add objects, change colours). Keep it accurate when behaviour changes, for example the research page URL in M4.

## Notes for M4 (from the agent who did M0–M3)

- **Current navigation is `#hash` based** (`src/sky/sections.ts`, `href("…")` in `src/layouts/Base.astro`, `backHref` in `src/pages/index.astro`). M4 replaces it with `router.ts` and real URLs. Research slugs are the content file names (`Section.slug` in `src/lib/content.ts`, for example `planetary-defence`), but bodies use ids (`pha`); map between them in one place.
- **Owner rulings that apply to M4** (above, "before M0", item 3): `/logbook` with no hash zooms the Skylark body with the satellites animation and underlines no entry; logbook entries without a body (`#soph`, `#hack`) zoom the same body with the sphere; a direct load of a section URL starts zoomed in, with no entry glide and the slip and nav shown without a fade (`createBodies(defs, false)` and `snapCamera()` already exist). Logbook entry elements currently have `id="log-<id>"`; M4 needs `/logbook#<id>` to work, so revisit that prefix.
- **No-JS (M4.5):** the slip and nav fade (`opacity: 0` until `body.ready`), the panel's `opacity: 0` until `.open`, and `body { overflow: hidden }` all hide or trap content without JavaScript. Gate them under a class the boot script sets (planned in "before M0", item 4).
- **Tests that will need updating:** `parity.spec.ts` and `interaction.spec.ts` open sections with `location.hash = id`; `text-coverage.spec.ts` and `layout.spec.ts` do too. Keep desktop parity pixel-identical (36 cases).
- **Process lessons:** never `git checkout <file>` to undo an experiment while there are uncommitted changes (back up and restore instead). Check `npm run check`'s own exit code before committing (not a grep's). Only one `astro preview` may run per project (`npx astro preview stop`). On this Windows machine shells start in lowercase `c:\`; `npm test` handles it via `scripts/vitest.mjs`.

## 2026-11-26: M4 notes (agent)

- **Each page holds only its own panel.** `/about`, `/cv`, `/logbook` and `/research/<file name>` each server-render one `<article>` in `#panel`; `/` has an empty panel. With JavaScript, `src/sky/router.ts` fetches the target page, moves its article into the panel, and swaps the head elements marked `data-page-meta` (and the title). The alternative, putting every panel in every page, would have meant hidden copies of all the text on every URL, which is worse for search and page weight. Pages are fetched once (the page booted on needs no fetch) and every page is prefetched after `load`, so in-place swaps rarely wait. If the article is not ready yet, the zoom starts at once and the panel opens when it arrives. If the fetch fails (offline, server error), the router reloads the URL, which is already in the address bar, as a normal page.
- **One route table.** `src/lib/content.ts` builds `routes` (page path → body id, body id → URL, logbook entries → their bodies), the only place research slugs meet body ids. The layout writes it as `#sky-routes` JSON, and `src/sky/routes.ts` resolves a URL to a view (unit-tested). Paths honour Astro's `base`, so a sub-folder deploy (GitHub Pages project site) also works.
- **Direct loads.** A section page is served with `body.zoomed.ready` and `#panel.open`, so the panel and the slip and nav are visible at first paint with no fade, even before the script runs. The canvas boots with `entry: false` (bodies start on their orbits) and `snapCamera()`. The prototype's 2.6 s deep-link delay (`DEEP_LINK_DELAY_MS`) is removed, as the owner's direct-load ruling replaces it.
- **What the router intercepts:** left clicks without modifier keys on same-origin links whose URL is one of the site's views. New-tab clicks, `target`/`download` links, other sites, and files (PDFs) are left to the browser. A link to the view already showing does nothing, which is what the prototype's `#hash` did. Back, Forward, and `#hash` edits in the address bar arrive as `popstate`. They play the same eased transitions, so going back reverses the zoom.
- **Logbook entry ids (M4.3).** Entries now carry the bare entry id (`id="cfs"`, was `log-cfs`), so `/logbook#cfs` scrolls to the entry natively, even without JavaScript. With JavaScript the router underlines it and scrolls it into view ("nearest", so a visible entry does not move): at once on a direct load, or after the panel starts opening on in-place navigation, as in the prototype. Because entry ids now share the page with element ids (`sky`, `panel`, `pdf`…), the link crawl fails on any page with a repeated id.
- **The domain (M4.4).** It is not known yet, so `content/site.md` gained `site_url: TBA`, the one place to set it. Its schema accepts an `https://` address or `TBA`, it is listed by `npm run tba`, and it fails `TBA_STRICT=1`, which is right for a launch gate. Canonical links, `og:url`, `og:image` and sitemap entries must be absolute URLs. So while the domain is TBA they are left out rather than guessed: the sitemap is an empty, valid `<urlset>`, `robots.txt` has no `Sitemap:` line, and the Twitter card is `summary`, not `summary_large_image`. I checked the domain-known state by building once with `https://example.com` and then restoring `site.md` from a backup. `src/lib/seo.ts` holds this logic and is unit-tested in both states.
- **Descriptions.** The landing page and `/logbook` use `meta_description`. About, CV, and research pages use their own lede, which is already the content's one-paragraph summary of the page. Nothing new was written.
- **Link preview (`npm run og`).** A script renders the landing view at 1200×630 in the default dark mode, after the entry glide and before the idle hint, with the parity tests' frozen clock and seed, so reruns give the same image. It serves `dist/` with a small built-in server rather than `astro preview`, so it never clashes with a preview that is already running. It also renders `apple-touch-icon.png` (180 px, on the dark background, since iOS shows transparency as black) and `favicon.ico` (one 32 px PNG). These files are committed, because making them needs a browser. Rerun after changing colours, the name, or the tagline (`GUIDE.md`). No `og:image:alt` is set: it is optional, and content has no text for it.
- **Favicon.** `public/favicon.svg` is the central body drawn as the canvas draws it: the same radial shading geometry and the same token mixes, in the `about` ink. It uses light-mode colours, plus dark-mode colours under `prefers-color-scheme: dark`, so it reads on either kind of browser tab. `npm run tokens` generates it from `design/tokens.json` before every dev, build, and check, so it is git-ignored like `tokens.css` and stays in step with palette changes. This is a new graphic, so it is flagged for the owner's review.
- **Sitemap and robots** are hand-written Astro endpoints (`src/pages/sitemap.xml.ts`, `robots.txt.ts`) rather than `@astrojs/sitemap`, to avoid a new dependency.
- **No JavaScript (M4.5).** The head script now also adds `html.js`, using `classList` so it no longer overwrites the theme class. Everything that hides content until the canvas is ready applies only under `html.js`: the slip and nav fade, the phone band's fade, and `body { overflow: hidden }`. Without script, `src/styles/nojs.css` makes each page a plain document. The header, panel, and footer flow top to bottom and the page itself scrolls, so nothing is clipped or covered at any size, and `/logbook#<id>` and `/cv#pdf` work as native fragments. The no-JS layer also:
  - hides the canvas, idle hint, phone switch, and theme button, which need script;
  - opens the Research menu on hover or focus at every size (a tap focuses the button);
  - shows the Logbook link on phones, because without the canvas there is no other way to reach it;
  - keeps the footer visible on section pages;
  - underlines the `:target` logbook entry, which the router does with script.

  Showing the panel needs no script: section pages are served with `#panel.open`. None of this changes the page when script runs, and parity and the layout suite are unchanged. Run without these rules, `tests/e2e/nojs.spec.ts` fails 26 of its 29 tests.
- **CV jump link.** On `/cv` the lede's "my CV" is a plain `#pdf` link. Without script it is an ordinary fragment link; with script, `sections.ts` scrolls the panel smoothly and leaves the URL alone, as before. Both are tested.
- **Landing URL.** The prototype's landing hash was `#sky`; the landing URL is now `/`.
- **Tests open sections in place.** `tests/e2e/support/routes.ts` reads the URLs from `content/` and clicks a real link, so parity, layout, text coverage and interaction tests go through the router. Parity is still pixel-identical (36 desktop cases): the router changes no frame or random-number order.

## 2026-11-26: after M4 (owner)

- **Domain and host.** The owner gave the domain, `justindt.ca`, and will set up GitHub Pages and the custom domain themselves (M7). `site_url` is set to `https://justindt.ca`, so canonical links, `og:url`, the preview image tags and the sitemap are now live in the build. The site is served from the domain root, so Astro's `base` stays `/`. No `CNAME` file or Pages workflow was added: that is M7 host configuration, which the owner is handling.
- **Continue to M5.** The owner said to continue after M4.

## 2026-11-26: after M5 (owner requests)

The owner tested the dev build in Firefox ("works great") and asked for two changes.

1. **Comet hint.** "Click and drag to throw a comet" (new content key `hint_comet` in `content/site.md`) shows when a visitor comes back to the landing view from a section, if they have not thrown a comet by 20 s after first arriving (`COMET_HINT_DELAY` in `src/config/interaction.ts`). The owner chose these answers:
   - **When:** counted from first arrival. A return after 20 s shows it at once.
   - **Dismissal:** it stays until the first throw, then never shows again. It hides while a section is open.
   - **Phones:** none.

   It also never shows under reduced motion, where comets are off. It is its own element (`#comet-hint`) in the idle hint's place and style, and it replaces the idle hint while shown. The 20 s count uses the simulation clock, which pauses in hidden tabs.
2. **Fly-in on every entry.** The owner wants the entry glide every time the landing page is entered (load, reload, re-entry), but not on returning from a section in place. Loads and reloads of `/` already played it; I measured this on a real clock in Chromium and Firefox, including a reload after visiting a section. The one entry that skipped it was a page restored from the browser's back-forward cache (Back from another site), which resumes frozen mid-orbit. That case now replays the glide (`restartEntry` in `src/sky/sim.ts`): bodies go back beyond the edge with their entry delays counted from the current time, and the camera returns to its boot position. The name slip and nav stay shown. Unchanged: a direct load of a section URL still starts zoomed with no glide (the earlier owner ruling), returning from it does not glide, and reduced motion never glides.
3. **Photos near the top** (owner request, "especially for the about me"). The figure now leads the text column, above the lede, on About, CV and every research page. This changes spec section 8, which put the figure after the prose. With two columns (≥ 1100 px) the photo sits at the top left, beside the record table. In one column (phones, tablets) it comes straight after the record table and readings, because the owner's earlier ruling keeps the record table first there. It can move above the table on narrow screens too if the owner wants.
5. **Text wraps around the record box** (owner request, "like in Word when you put in an image and get the text to wrap around it"). At ≥ 1100 px the record table, readings and notes are one box floated right, at the prototype's column width (2/5 of the space after a 30 px gap). The photo and text sit beside it, and once the text passes the box it runs the full panel width beneath it; it is not split into two columns. Lines under the box drop the 62ch cap, so they use the full width. The photo is its own block formatting context, so it stays whole beside the box. Below 1100 px nothing changes visually: the side box uses `display: contents`, so the record table stays first and the notes still follow the text. This replaces spec section 8's 1.5fr/1fr grid. A script-based version that moved overflow text into the right column was tried and dropped after the owner clarified. Everything is plain CSS, so it also works without JavaScript.
6. **Phone scroll buffer** (owner request: content cut off abruptly at the bottom sheet's edge while scrolling). On phones, with JavaScript, the sheet's padding stays fixed and only the article scrolls inside it. A CSS mask fades the content out across that padding, so text and photos fade at the edges instead of being sliced. The fade covers exactly the padding (26 px top, 30 px bottom), so the resting view is unchanged. The mask uses token colours only for their alpha. `sections.ts` resets the article's scroll as well as the panel's. Desktop is unchanged, and so is the no-JS document layout.
7. **Description and hosting.** `meta_description` now starts with the owner's full name. A GitHub Actions workflow (`.github/workflows/deploy.yml`) runs `npm ci`, `npm run check` and `npm run build` on every push to `main`, then deploys `dist/` to GitHub Pages (M7.1). With an Actions deployment, the custom domain is set in the repository's Pages settings, and a `CNAME` file is not needed (GitHub ignores it for Actions deployments). `TBA_STRICT=1 npm run build` now passes, because nothing is pending.
4. **Report-link test follows content.** The owner added `subradiance.pdf`. The test that assumed every research `pdf:` was empty now reads each file and checks the matching state: empty hides the line, TBA or a missing file shows "Coming soon", and a real file is a link that loads.

## 2026-11-26: M5 notes (agent)

- **Reduced motion (M5.1).** As the spec says:
  - no entry glide;
  - idle time scale 0.4 (`TIME_SCALE_IDLE_REDUCED`, new in `src/config/physics.ts`). The simulation also starts at that rate rather than easing down from 1;
  - no auto-rotation of the section object (dragging still turns it);
  - comets off: dragging never aims, and `spawnComet` refuses.

  Two consequences of comets being off are not spelled out in the spec, so I chose them:
  - The idle hint stays hidden. Its text ("Drag across empty space to throw a comet") offers something that no longer works, and content has no other hint to show.
  - The phone's Gravity/Comet switch is hidden, because a touch always pulls.

  The panel fades in place without its 16 px slide. The section zoom itself still eases, since the spec does not ask for it to snap. The preference is read once at boot.
- **Hidden tab (M5.1).** The frame loop stops scheduling frames while `document.hidden`, and on `visibilitychange` it restarts with the clock reset to "now". So nothing runs in a background tab, and nothing jumps when the tab comes back.
- **Relayout triggers (M5.2).** Layout (grid, slip, knockouts, landing band, panel and object fits) already re-ran on resize, on the first font load, and on theme change. Added:
  - `orientationchange`, because some browsers report the new size late;
  - `document.fonts` `loadingdone`, for fonts that arrive after the first set.

  Resize handling stays synchronous rather than batched per frame, because batching would move layout inside the frozen-clock frame order the parity test depends on.
- **Phone mode is tracked, not read once (M5.2).** `sky.coarse` (pointer coarse and ≤ 760 px) followed the viewport only at boot. A phone turned sideways past 760 px wide kept phone touch rules (a held finger pulls, a drag aims only in Comet mode) while the switch was hidden by CSS. A `matchMedia` listener now updates it, along with the hint text (the touch hint for the switch's mode, or the desktop hint).
- **Keyboard and focus (M5.3).**
  - **Closed panel is inert.** After leaving a section, the closed panel still holds the old article (it fades out with it). That article's links were invisible but still reachable by Tab, so the closed panel is now `inert`.
  - **Focus on open.** In-place navigation to a section moves focus to the article's heading (`tabindex="-1"`, no focus ring since it is not a control), so the next Tab continues in the panel and screen readers start at the new section. A direct load leaves focus alone.
  - **Focus on close.** If focus was inside the panel when it closes, it moves to the name, the link home, instead of being lost.
  - **Live region removed.** The panel's `aria-live="polite"` was removed. With focus moving to the heading, it would have read the whole article aloud on every swap.
  - **Dropdown.** It is a disclosure: a button with `aria-expanded`/`aria-controls` over a list of links. So `aria-haspopup`, which promises an ARIA menu with arrow-key handling, was dropped. Enter or Space toggles it, Tab walks the links, tabbing out closes it, and Escape closes it and returns focus to the button. Escape in a section still also returns to the landing view, as the spec says.
  - **Focus rings.** The existing ring (`a`, `button` `:focus-visible`) already covered every control. The new test checks each Tab stop on a section page.
- **Figure images (M5.4).** Already in place: lazy loading, async decoding, alt text from the caption, and the TBA or missing-file fallback to the placeholder print. Added the image's own width and height attributes, read from the file in `public/` at build time by a small header reader (`src/lib/image-size.ts`: PNG, JPEG, GIF, WebP; unit-tested) rather than a new dependency. CSS still crops the image to the 4:3 print. No content figure has a photo yet, so I proved it with a temporary one: `about.md` pointed at a copy of `og.png`, the build emitted `width="1200" height="630" loading="lazy" decoding="async"` with the caption as alt, and the image filled the print. Then `about.md` was restored from a backup and the image deleted.
- **Performance (M5.5).** An audit found no layout reads on the frame path. Every `getBoundingClientRect`, `getComputedStyle` and `offset*` read is in `layout.ts` or `theme.ts`, which run on resize, font, theme and section events. `tests/e2e/perf.spec.ts` enforces this. An init script wraps those APIs and `requestAnimationFrame`, then fails if a layout read happens inside a frame. A deliberately added read made it fail, so the probe works. The same script times each frame callback on the real clock at 1440×900, on the landing view (pointer moving, a comet in flight) and in all seven section views, in both themes. It requires the 95th percentile under 8 ms. Measured on this machine (headless Chromium): p95 between 2.8 and 5.8 ms, means 2.0 to 3.4 ms, so no optimisation was needed and nothing was retuned. The perf tests run as their own Playwright project after the others (`dependencies`) and in serial, so no other test competes for the CPU. Occasional single-frame spikes (up to about 20 ms) look like garbage collection; the 95th-percentile budget tolerates them.

## Layout deviations from the prototype

### M1.9 (2026-11-26): what changed, where, and why

**Owner review (2026-11-26): approved.** The owner reviewed the phone header band (L1) and asked to keep it.

Found by surveying the port at 320×568, 360×640, 375×667, 390×844, 430×932, 844×390 (landscape phone), 768×1024, 1024×768, 1024×1366, 800×600, 1280×720, 1366×768, 1920×1080, and 2560×1440. Every fix applies only where the layout actually breaks, so 1280×800 and 1440×900 stay pixel-identical to the prototype (the parity test still enforces this).

**Verification.** `tests/e2e/layout.spec.ts` checks 20 sizes from 320×568 to 2560×1440, including touch tablets and landscape phones, in the landing view and two sections. Run against the code from before M1.9, the same suite fails 30 of its 61 tests (every phone, tablet, and landscape section, the 320, 360, and 768 landings, and the menu), so it really does catch these problems. The phone parity cases were retired, as planned (see docs/parity/M1/README.md).

**Removed:** `SLIP_PAD_RIGHT_PHONE` (the phone band replaces the phone slip). **Added:** `PANEL_SLIP_GAP`, `OBJECT_BAND_GAP`, and `SHORT_MAX_HEIGHT` in `src/config/layout.ts`. **Tooling note:** Astro 7 allows only one `astro preview` per project. A stray preview server blocks the e2e web server; stop it with `npx astro preview stop`.

| # | Where | Problem seen | Change |
|---|---|---|---|
| L1 | Phones (≤ 760 px) | At 320–360 px the name runs under "About". The slip is a narrow column with the tagline broken over 5–8 lines and a band of empty colour below. The landing system shrinks. | The slip becomes a full-width header band. The name and nav share the first row, and the nav wraps to its own right-aligned row when they don't fit. The tagline spans the full width below. The band's bottom still snaps to a grid line, and its left, top, and right edges are the viewport edges (which are grid lines). |
| L2 | 761 px to about 1000 px (tablet portrait, small windows) | The slip is capped short of the nav, but the tagline is set to one line, so it spills past the slip and reaches "About". | When the slip is capped, the tagline may wrap inside it. |
| L3 | Section view wherever the slip and panel overlap horizontally (768–1279 px wide, landscape phones) | The panel's fixed 78 px top lets it cover the tagline. | The panel starts 12 px below the slip's bottom. Its bottom edge stays where it was, so it gets shorter. |
| L4 | Section object, all layouts | On phones and short screens the object sits under the slip or behind the bottom sheet. | The object is kept within the band between the slip and the footer (wide) or the bottom sheet (phones), 12 px clear of each, moving within that band or shrinking only when the spec's position doesn't fit. |
| L5 | Hover devices | After a Research item is chosen, CSS hover keeps the menu open over the record table. | Choosing an item closes the menu, and hover can't reopen it until the pointer leaves the dropdown. |
| L6 | Narrow screens | The desktop hint is one line and overflows below about 400 px. | The hint may wrap, centred, within the screen's side margins. |
| L7 | 1600 px and wider | The panel grows to 1100–1500 px with a giant empty print and short lines in a wide column. | The panel is capped at 1040 px wide and centred in the space to the right of the object, and the figure is capped at 480 px. |
| L8 | Phone bottom sheet on short phones | At 568 px tall the 60% sheet leaves only about 100 px for the object. | The sheet's max height is min(60%, the space that leaves at least 160 px between the slip and the sheet). |
| L9 | Short screens wider than a phone (≤ 500 px tall, such as landscape phones) | In a section the panel is about 200 px tall, because 72 px are kept clear for a footer. | In a section the footer hides, as it already does on phones, and the panel and object use that space. |

### Planned for M1.6, from the pre-M0 screenshots (1440×900, 1024×768, 390×844)

Root causes found so far, to fix during the port. Each will be checked with screenshots at phone (360, 390, 430 wide), tablet (768, 1024), laptop (1280, 1440), and wide (1920+), in both themes.

1. **Panel collides with the name slip at mid widths.** The panel's top is a fixed 78 px, but the slip's bottom snaps to a grid line: 101 px at 1440×900 and about 104 px at 1024×768. At 1024 the panel starts at 40vw + 8 = 418 px while the slip reaches 512 px, so the tagline sits on top of the panel. This is the "overlapped text" in wide-screen sections. Plan: put the panel's top below the slip's measured bottom (plus a gap), and its left edge past the slip whenever the two would overlap.
2. **Research menu stays open over the panel.** On hover devices, CSS `:hover` keeps the menu open after an item is chosen because the pointer hasn't moved, so it covers the record table. Plan: close it on selection and suppress hover-open until the pointer leaves the dropdown.
3. **Phone name slip is too tall and uneven.** At 390 px the tagline wraps to 5 lines and the slip's bottom snaps to the next whole 34 px grid cell, leaving up to a cell of empty panel colour below the text. The slip's right edge also runs into the nav. Plan: tighten how the tagline wraps and fits beside the nav, and snap the bottom to the nearest grid line that still clears the text, not always the next one down.
4. **Phone sections: object hidden behind the slip.** The section object is centred at 0.25 H (211 px at 844 high), but the slip ends near 156 px and the object's extent reaches above that. Plan: centre the object in the band between the slip's bottom and the bottom sheet's top.
5. **Phone footer wraps to two rows** and the touch switch sits close above it. Check that the hint, switch, and footer never overlap at 360 px wide.
