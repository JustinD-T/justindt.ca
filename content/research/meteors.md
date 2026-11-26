---
# =====================================================================
# RESEARCH: FAINT METEORS  (URL: /research/meteors)
# Appears in: Research dropdown, landing-page hover label, and this page.
# =====================================================================
body: wmg                           # links to the orbiting body + ink colour (src/config/bodies.ts); do not change unless you also change that file
order: 4                            # position in the Research dropdown (1 = top)
title: Faint meteors                # page heading, dropdown label, hover label
designation: 2025 GD                # MPC-style designation (dropdown, hover label, record table)
discovered: Apr – Sep 2025
class: Western Meteor Physics Group      # institution or group ("Class" row)
subclass: Summer Research Intern        # your role ("Subclass" row)
observers: Dr. Peter Brown, Dr. Denis Vida

lede: >-
  Sensitive EMCCD cameras catch meteors far too faint for the eye, but reducing each
  one by hand was slow and limited how precisely their paths could be measured.

readings:
  - label: Spatial accuracy
    value: 4× better than manual
  - label: Uncertainty
    value: 3× lower
  - label: Unlocked
    value: ~200,000 trajectories

outputs:                            # joined with semicolons into one sentence after "Outputs."
  - first-author paper in preparation for Experimental Astronomy
  - talk at Asteroids, Comets, Meteors 2026 in Poznań, CSA-funded
  - results presented to NASA’s Meteoroid Environment Office
  - co-author on a new iron-meteoroid entry model (JGR Planets, in review)
tools: Python, OpenCV, PySwarms, NumPy, SciPy, Astropy
pdf:                                # optional full report (PDF) shown after the Outputs line, e.g. /files/research/meteors.pdf (put the file in public/files/research/); empty hides it
pdf_link_text: Full report (PDF)    # the words shown as the link

figure:
  image:                            # e.g. /images/research/meteors.jpg
  caption: Photo caption goes here.
---
<!-- Each "## Heading" becomes an italic run-in heading: "Heading." followed by its paragraph. -->

## The work
I built an automated reduction pipeline that finds each meteor in the frames with computer vision, then fits its position and shape frame by frame using particle-swarm optimisation and numerical function fitting.

## Why it matters
Faint meteoroids are the population most likely to strike satellites. Automating the reduction made a backlog of observations usable for physical-property and trajectory studies, and helped establish the cameras as scientifically viable for that work.
