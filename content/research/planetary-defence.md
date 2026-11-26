---
# =====================================================================
# RESEARCH: PLANETARY DEFENCE  (URL: /research/planetary-defence)
# =====================================================================
body: pha                           # links to the orbiting body + ink colour (src/config/bodies.ts)
order: 1
title: Planetary defence
designation: 2026 RD
discovered: Sep 2026 – present
class: Western Physics & Astronomy      # institution or group ("Class" row)
subclass: Scholars Electives Researcher # your role ("Subclass" row)
observers: Prof. Paul Wiegert

lede: >-
  When a new near-Earth asteroid is found, how long do we have before it passes Earth,
  and does the direction it approaches from decide that? Some are only spotted after
  closest approach.

readings:
  - label: Data
    value: MPC catalogue, JPL CAD
  - label: Key variable
    value: Solar elongation
  - label: Status
    value: Early phase

outputs: []
tools: Python, orbit propagation, MPC and JPL data
pdf:                                # optional full report (PDF) shown after the Outputs line, e.g. /files/research/planetary-defence.pdf (put the file in public/files/research/); empty hides it
pdf_link_text: Full report (PDF)    # the words shown as the link

figure:
  image:
  caption: Photo caption goes here.
---
<!-- Each "## Heading" becomes an italic run-in heading. -->

## The approach
Earlier studies mostly used simulated asteroid populations. I’m working from the real Minor Planet Center catalogue and JPL’s close-approach records, comparing warning time against solar elongation, size, miss distance, speed, and orbit class.

## Analyses
Which objects were found before versus after closest approach; maps of where they sat relative to the Sun, coloured by days of warning; and back-propagated orbits to find when each first became plausibly visible, compared with when it was actually discovered.
