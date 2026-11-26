# Content

All visible text on the site comes from the files in this folder. The build reads them and fails with a clear message if a required field is missing, so you can edit freely without touching code.

| File | Controls |
|---|---|
| `site.md` | Name slip, tagline, nav labels, footer links, hints, toggle labels, shared labels, page titles and descriptions |
| `about.md` | About page (central body) |
| `research/*.md` | One file per research project: dropdown entry, hover label, and its page |
| `cv.md` | CV page and the PDF link |
| `logbook.md` | Logbook entries, and which ones get a small orbiting body |
| `to-be-added.md` | Not shown on the site: the list of missing links, files, and info, and how pending items display until filled in |

How the files work:

- The block between the two `---` lines is the frontmatter. Edit the values to the right of each colon; keep the keys on the left.
- Lines starting with `#` inside the frontmatter, and `<!-- ... -->` in the body, are comments explaining where each piece appears. They never show on the site.
- In page bodies, every `## Heading` becomes an italic run-in heading ("Heading." followed by the paragraph).
- Images go in `public/images/`, the CV PDF in `public/files/`; reference them with a path starting `/`.

Anything not ready yet: set the value to `TBA` (links and files) or leave the optional field empty. It shows as "Coming soon" instead of a dead link. Run `npm run tba` to see everything still pending.

Adding a research project: copy one file in `research/`, change every value, give it a new `body` id, and add a matching entry in `src/config/bodies.ts` (orbit radius and ink colour). The total number of bodies, including the central one, stays at 10 or fewer.
