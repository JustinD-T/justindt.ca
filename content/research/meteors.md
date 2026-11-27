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
  Every day, Earth is struck by countless meteors too faint for the human eye, and these
  tiny particles are the ones most likely to hit and damage satellites. Ultra-sensitive
  cameras can see them, but every meteor had to be measured by hand, leaving most of the
  data untouched. I built the system that automated it.

readings:
  - label: Measurement accuracy
    value: 4× better than by hand
  - label: Uncertainty
    value: 3× lower
  - label: Meteors made usable
    value: ~200,000

outputs:                            # joined with semicolons into one sentence after "Outputs."
  - first-author paper in preparation for Experimental Astronomy
  - talk at Asteroids, Comets, Meteors 2026 in Poznań, the field's flagship international conference, funded by the Canadian Space Agency
  - results presented to NASA's Meteoroid Environment Office
  - co-author on two papers on meteoroids and satellite impact risk, one in review with JGR Planets and another in preparation
  - 3+ presentations at student research conferences and meetings
tools: Python, OpenCV, PySwarms, NumPy, SciPy, Astropy
pdf:                                # optional full report (PDF) shown after the Outputs line, e.g. /files/research/meteors.pdf (put the file in public/files/research/); empty hides it
pdf_link_text: Full report (PDF)    # the words shown as the link

figure:
  image: /images/ACM2026.jpg                            # e.g. /images/research/meteors.jpg
  caption: With the Western Meteor Group at Asteroids, Comets, Meteors 2026 in Poznań, Poland, where I presented my work.
---
<!-- Each "## Heading" becomes an italic run-in heading: "Heading." followed by its paragraph. -->

## The work
I designed and built an automated pipeline that does what previously took a person hours of careful work. It spots each meteor in the camera footage using computer vision, then traces its exact position and brightness frame by frame using an optimisation method inspired by how flocks of birds search for food. The result is both far faster and far more precise than measuring by hand.

## Why it matters
Faint meteoroids are the population most likely to strike spacecraft, yet they were the least studied because the data was too slow to process. My pipeline turned a backlog of roughly 200,000 observations into usable science, and the results helped convince NASA's Meteoroid Environment Office that these cameras can be trusted for measuring meteor paths and physical properties. That work now underpins ongoing research into satellite impact risk.