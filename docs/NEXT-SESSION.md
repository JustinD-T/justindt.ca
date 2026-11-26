# Prompt for the next agent session

Paste the block below into a new Claude Code session opened at the repo root (`c:\source\justindt`).

---

You are continuing a port of an approved single-file prototype (`reference/orbit-prototype.html`) into a maintainable Astro static site. Milestones M0–M3 are done and committed on `main`. Your job is **M4 (routing and pages)**, then stop for the owner's review.

**Read first, in this order:** `CLAUDE.md` (the rules; they are binding), `docs/04-PLAN.md` (milestones, ticks, and the Progress log; read the M3 entry), `docs/DECISIONS.md` (owner rulings, design notes, approved scope additions, and a **"Notes for M4"** section written for you), then `docs/01-BRIEF.md` (routing table) and `docs/02-SPEC.md`. Skim `GUIDE.md`, the owner's one-page guide, which you must keep accurate.

**Where things stand:**
- **Canvas port:** the app in `src/sky/` is pixel-identical to the prototype at 1440×900 and 1280×800, enforced by `tests/e2e/parity.spec.ts`.
- **Single sources:** colours come from `design/tokens.json` (`npm run tokens`); text comes from `content/` through `src/content.config.ts` and `src/lib/content.ts`.
- **Guards:** a text-coverage test, a component literal-text lint, a colour-literal check, TBA handling (`npm run tba`, `TBA_STRICT=1`), and a 20-size responsive layout suite.
- **Navigation is still `#hash` based** on a single page (`src/pages/index.astro` renders every section panel; `src/sky/sections.ts` shows one). M4 replaces that.

**M4 tasks** (see the plan for definitions of done):
1. Real pages: `/`, `/about`, `/cv`, `/logbook`, `/research/<file-name>`, each server-rendering its full panel content. The build already outputs files (`build.format: "file"`, `trailingSlash: "never"`).
2. `src/sky/router.ts`: intercept internal links, update the URL with the History API, run the zoom and panel transitions in place, and play the reverse on Back and Forward. A direct visit to a section URL boots already zoomed in, with no entry glide and no slip or nav fade (owner ruling).
3. `/logbook#<id>` highlights and scrolls to that entry; log bodies link there. `/logbook` with no hash zooms the Skylark body, satellites animation, with no entry underlined (owner ruling).
4. Per-page title (title + `meta_title_suffix`), description, canonical URL, Open Graph and Twitter tags, a generated 1200×630 link preview of the landing view, favicons, `sitemap.xml`, and `robots.txt`. The domain isn't known yet: keep canonical/OG URLs configurable, and list the domain as a gap in `content/to-be-added.md` rather than inventing one.
5. No-JS: every page is readable and navigable with JavaScript off. Gate the hidden-until-ready styles behind a class set by script, and don't trap content with `overflow: hidden`.
6. Keep the owner's CV jump link working: on `/cv` it becomes a plain `#pdf` link (works without JS), with smooth panel scrolling when JS is on.

**Rules that bit the previous session:**
- **Commit honestly:** run `npm run check` to a log and test its own exit code before committing, never through a grep pipe. One commit per task, with messages like `M4.2: …`, ending with the attribution line from your environment.
- **Undo safely:** never use `git checkout <file>` to undo an experiment while there are uncommitted changes. Back up and restore instead.
- **One preview server:** Astro 7 allows only one `astro preview` per project. Run `npx astro preview stop` if Playwright's web server fails to start.
- **Frozen-clock tests:** they replace `requestAnimationFrame`, so wait with `waitFor()` from `tests/e2e/support/freeze.ts`, not raw `waitForFunction`.
- **Prose edits:** shell quoting breaks on apostrophes; use the Edit tool.

**Verify, don't assume:**
- **Every task:** after each one, run `npm run check` and `npm run test:e2e`. Update the tests that open sections with `location.hash = id` so they use the new URLs.
- **Parity:** desktop parity must stay pixel-identical.
- **New behaviour:** add e2e tests for direct loads, in-place navigation, Back and Forward, `/logbook#id`, the meta tags, the link crawl over all pages, and a JavaScript-disabled run.

**Keep the records current:** tick tasks in `docs/04-PLAN.md`, log non-obvious choices in `docs/DECISIONS.md`, and add a dated Progress-log line when M4 is done. If the spec and prototype disagree, or something is ambiguous, stop and ask the owner; don't guess. Never invent content: missing facts stay `TBA`.

When M4 meets its definition of done, stop. Then give the owner a short summary covering what changed, what they should look at, the test totals, and what M5 contains.
