# 03. Content pipeline

The owner must be able to change any visible word without opening `src/`. Every user-visible string comes from `content/`, compiled in at build time.

## Files

The `content/` folder is already written and filled with the final copy. Do not reword it. Read `content/README.md` and the comments inside each file; the comments say exactly where each value appears.

| File | Collection | Shape |
|---|---|---|
| `content/site.md` | `site` (single entry) | frontmatter only |
| `content/about.md` | `pages` | frontmatter + markdown body |
| `content/cv.md` | `pages` | frontmatter + markdown body |
| `content/research/*.md` | `research` | frontmatter + markdown body, one file per project |
| `content/logbook.md` | `logbook` (single entry) | frontmatter only, an `entries` list |

Configure Astro content collections to read from the root `content/` folder (not `src/content/`), using the glob loader.

## Schemas (Zod, in `src/content/config.ts`)

Write strict schemas so a missing or misspelled field fails the build with the file name and field. Required unless marked optional.

- **site:** every key present in `content/site.md`. `footer_links` is an array of `{ label, url }`.
- **Shared section fields** (about, cv, research): `title`, `designation`, `discovered` (string), `class` (institution or group), `subclass` (optional, the role; empty hides the row), `observers` (optional, empty hides the row), `lede`, `readings` (array of `{ label, value }`, may be empty), `outputs` (array of strings, may be empty), `tools` (optional string), `figure: { image (optional), caption }`.
- **about, cv:** add `hover_name`. **cv:** add `pdf`, `pdf_sentence_before`, `pdf_link_text`, `pdf_sentence_after`.
- **research:** add `body` (must match a research body id in `src/config/bodies.ts`), `order` (positive integer, unique).
- **logbook:** `title`, `entries` (array of `{ id, title, dates, role, text, body (optional), hover_name (required when body is set), designation (required when body is set) }`). Ids unique and URL-safe.

Add a build-time check (in `lib/content.ts`) that every body in `src/config/bodies.ts` has exactly one content entry pointing at it, and that no content entry points at a missing body. Fail the build with a clear message otherwise.

## To be added (TBA) handling

Unfinished items must never produce a dead link, a 404, or invented text. `content/to-be-added.md` is the owner's list of pending items; it is not rendered.

- **The TBA value.** Any link or file field (`footer_photography_url`, `footer_links[].url`, `pdf`, `figure.image`) may be the exact string `TBA`. Schemas accept `TBA` for these fields.
- **Rendering a TBA link:** output the link's label as plain text (not an anchor), followed by `tba_label` from `site.md` in a muted style with `tba_title` as its `title` attribute. Example: "See my photography" then "Coming soon". The element keeps its `data-grid-knockout` attribute.
- **Rendering a TBA sentence link** (the CV PDF sentence): render the sentence with the link text as plain text, followed by the label.
- **Figures:** `TBA` or empty `figure.image` shows the placeholder print.
- **Missing files count as TBA.** At build time, check every local path in content (`pdf`, `figure.image`) against `public/`. If the file does not exist, render exactly as TBA and add it to the report, so a typo never ships a broken link.
- **Report:** `npm run tba` prints every TBA value and missing file (file, field, current value) plus the unchecked items in `to-be-added.md`. The normal build prints the same report as warnings but succeeds. `TBA_STRICT=1 npm run build` fails if anything is pending; use it as the launch gate.
- **Link check:** a test crawls the built site and fails on any internal link or asset that 404s. External links are checked in the report only (warnings), so a slow third-party site never breaks the build.
- The text-coverage test must include `tba_label` and `tba_title` as content strings.

## Rendering rules

- Markdown bodies: each `## Heading` plus the paragraph(s) after it render as run-in paragraphs: `<p><span class="run">Heading.</span> paragraph text</p>`. A small remark/rehype plugin or a custom renderer is fine. No other headings are rendered as headings.
- `outputs` render as one sentence after the run-in label, joined with `; ` and ending with a full stop.
- `figure_prefix` from `site.md` precedes every caption.
- Typographic characters (’, –, ×, →, ₃) are already in the content; preserve them exactly.
- HTML comments in markdown bodies and `#` comments in frontmatter never reach the page.

## Text in the canvas

The canvas needs hover names, designations, and hint text. `lib/content.ts` builds one typed object containing only those strings, keyed by body id, and the base layout writes it as JSON in a `<script type="application/json" id="sky-text">` tag. `src/sky/` reads that tag at boot. No string literals for display inside `src/sky/`.

## Text-coverage test (required from M3 onward)

A Playwright test visits every route in both themes and on desktop and phone viewports, collects all visible text (`innerText` of the document plus `aria-label`, `alt`, and `title` attributes, plus the JSON in `#sky-text`), splits it into lines, and asserts each non-empty line appears in the combined text of the `content/` files after markdown and YAML parsing. The test prints any offending string and the component it came from. Allow-list only punctuation-only strings and numbers produced by layout (none are expected).

Also add a lint rule that flags string literals in JSX-like markup inside `.astro` components (for example `eslint-plugin-astro` with a no-literal-text rule, or a small custom script run in CI that greps component templates for text nodes). Either is acceptable as long as it runs in `npm run check`.

## Owner workflow (document this in the repo README)

1. Edit a file in `content/`.
2. Run `npm run dev` to preview, or push to trigger the host's build.
3. If the build fails, the error names the file and field to fix.
