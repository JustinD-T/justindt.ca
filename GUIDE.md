# Site guide

Preview while you edit: run `npm run dev` and open <http://localhost:4321>. Before you push, run `npm run check`. If something is wrong, the error names the file and the field.

## Edit text

All text lives in `content/`. The `#` comments in each file say where each value appears.

- **Change words:** edit the value to the right of the colon, and keep the key on the left. Put quotes around a value that contains `: `.
- **Page text:** below the second `---` line, each `## Heading` followed by a paragraph appears as an italic run-in heading ("Heading. text…").
- **Hide an optional row:** leave the field empty, for example `subclass:`.
- **Not ready yet:** set a link or file to `TBA`, and it shows as "Coming soon". Run `npm run tba` to list everything still pending.
- **Domain:** once the site has one, set `site_url` in `content/site.md` (for example `https://example.com`). Link previews, the canonical address, and `sitemap.xml` use it.
- **Photos and PDFs:** put photos in `public/images/` and PDFs in `public/files/`, then reference them with a path starting with `/`, for example `figure.image: /images/meteors.jpg`. Photos (JPEG, PNG, WebP or GIF) are shown in a 4:3 frame and cropped to fit, so a landscape photo about 1200 px wide works best. The caption doubles as the photo's description for screen readers. A research project's `pdf:` adds a "Full report (PDF)" link after its Outputs line.

## Add an object

**A research project** needs two edits:

1. Copy a file in `content/research/` (the file name becomes its address: `meteors.md` is `/research/meteors`). Change every value, give it a new `body:` id, and set `order:` (its position in the Research menu).
2. Add one line to `src/config/bodies.ts` with the same id. Copy a research line and change `id`, `orbitRadius` (pick an empty orbit between 125 and 400), `phase` (its starting angle, 0 to 6.28), `ink` (its colour), and `animation` (`sphere`, `meteors`, `haze`, `wind`, `flybys` or `satellites`).

**A logbook entry:** add it to `content/logbook.md`. Its `id` is its address, `/logbook#<id>`. To give it a small orbiting body, also set `body:`, `hover_name:` and `designation:` on the entry, and add a `type: "log"` line to `bodies.ts`.

**Keep to about 10 bodies** in total so they never crowd. Two bodies can share an orbit if their `phase` values differ by 3.14.

## Change colours

All colours live in `design/tokens.json`. With `npm run dev` running, the page updates as soon as you save.

- **Switch palette:** set `"activePalette"` to `"violet"`, `"baltic"` or `"khaki"`.
- **Change one colour:** edit it under `palettes.<name>.light` or `palettes.<name>.dark`. Every colour needs a value in both modes.
- **A new colour for a new object:** add it under a new name (for example `"nrc"`) in both `light` and `dark`, add that name to the `InkRole` list at the top of `bodies.ts`, and use it as the object's `ink`.

## Link preview and icons

`public/og.png` is the image shown when someone shares a link to the site. `public/favicon.ico` and `public/apple-touch-icon.png` are the tab and home-screen icons. After you change colours, the name, or the tagline, run `npm run og` to make them again from the landing view. To use your own preview image instead, replace `public/og.png` with any 1200×630 PNG. The SVG tab icon (`favicon.svg`) follows `design/tokens.json` by itself.
