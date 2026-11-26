---
# =====================================================================
# TO BE ADDED
# Everything still missing or unfinished on the site, in one place.
# This file is not shown to visitors. The build reads it only to cross-check:
# the "TBA report" (npm run tba) lists these items plus any TBA value or missing
# file it finds across content/, so nothing slips through.
#
# How pending items behave on the live site until you fill them in:
#   - A link or file set to TBA renders as plain text followed by the
#     tba_label from site.md (e.g. "See my photography · Coming soon"),
#     never as a dead link or a 404.
#   - A figure with no image shows the placeholder print.
#   - A missing file (e.g. the CV PDF) is treated the same as TBA, even if
#     the path is filled in, so a typo in a file name never breaks a link.
#
# When you finish an item: fill in the value in the file named under "where",
# then tick it here (change [ ] to [x]) or delete the line.
# =====================================================================
---

## Dead links (currently rendered as "Coming soon")

- [x] Photography website. Where: `site.md` → `footer_photography_url` (replace `TBA` with the full URL)

## Files

- [ ] CV PDF. Where: put the file at `public/files/Justin-Domagala-Tang-CV.pdf`, then set `cv.md` → `pdf: /files/Justin-Domagala-Tang-CV.pdf` (replace `TBA`)
- [ ] Full report PDF for Planetary defence (optional; hidden until set). Where: put the file at `public/files/research/planetary-defence.pdf`, then set `research/planetary-defence.md` → `pdf: /files/research/planetary-defence.pdf`
- [ ] Full report PDF for Contrail winds (optional; hidden until set). Where: `public/files/research/contrails.pdf`, then `research/contrails.md` → `pdf`
- [ ] Full report PDF for Quantum subradiance (optional; hidden until set). Where: `public/files/research/subradiance.pdf`, then `research/subradiance.md` → `pdf`
- [ ] Full report PDF for Faint meteors (optional; hidden until set). Where: `public/files/research/meteors.pdf`, then `research/meteors.md` → `pdf`
- [ ] Link-preview image (1200×630). Where: `public/og.png`; the agent generates a default from the landing view, replace it if you want a custom one
- [ ] Figure photo for About. Where: `about.md` → `figure.image`, file in `public/images/`
- [ ] Figure photo for Faint meteors. Where: `research/meteors.md` → `figure.image`
- [ ] Figure photo for Quantum subradiance. Where: `research/subradiance.md` → `figure.image`
- [ ] Figure photo for Contrail winds. Where: `research/contrails.md` → `figure.image`
- [ ] Figure photo for Planetary defence. Where: `research/planetary-defence.md` → `figure.image`
- [ ] Figure photo for CV. Where: `cv.md` → `figure.image` (or leave the placeholder)

## Information to expand or confirm

- [ ] Figure captions for every page above (each currently "Photo caption goes here."). Where: the `figure.caption` field in each file
- [ ] Final review of the About text. Where: `about.md` (lede and body)
- [ ] Final MPC-style designations for every body. Where: `designation` in each section file and in `logbook.md` entries
- [ ] Link the meteors paper once published. Where: `research/meteors.md` → `outputs` (add the journal link in the text)
- [ ] Planetary defence results as the project progresses. Where: `research/planetary-defence.md` → `readings` and body
- [ ] Subradiance status once beam-on measurements are done. Where: `research/subradiance.md` → `readings` (Status) and "Where it stands"

## Launch

- [ ] Hosting provider (Netlify, Cloudflare Pages, or GitHub Pages)
- [ ] Domain name. Where: `site.md` → `site_url` (replace `TBA` with the address, e.g. `https://example.com`). Until then link previews show no image, and pages have no canonical address or sitemap entries.
