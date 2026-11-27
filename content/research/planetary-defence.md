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
  In 2013, an asteroid nobody had seen coming exploded over Chelyabinsk, Russia, injuring
  more than 1,500 people. It arrived from the direction of the Sun, where telescopes cannot
  look. Some asteroids are still only discovered after they have already passed Earth.
  I am measuring how much warning time we really have, and how much of it the Sun takes away.

readings:
  - label: Built on
    value: Real discoveries, not simulations
  - label: Core question
    value: Does the Sun hide threats?
  - label: Status
    value: Active, early phase

outputs: []
tools: Python, orbit propagation, MPC and JPL data
pdf:                                # optional full report (PDF) shown after the Outputs line, e.g. /files/research/planetary-defence.pdf (put the file in public/files/research/); empty hides it
pdf_link_text: Full report (PDF)    # the words shown as the link

figure:
  image: /images/HERA-DART.jpg
  caption: Didymos and Dimorphos imaged by ESA's Hera mission, following NASA's DART impact, humanity's first test of asteroid deflection.
---
<!-- Each "## Heading" becomes an italic run-in heading. -->

## The approach
Most previous studies of warning time relied on simulated asteroid populations. I am working directly from the real record: the Minor Planet Center's catalogue of known asteroids and NASA JPL's history of close approaches to Earth. For each object, I ask how much warning we had, and whether its direction relative to the Sun, its size, its speed, or its orbit made the difference.

## Analyses
I am separating the asteroids caught before their closest approach from those found only afterward, and mapping where each one sat in the sky relative to the Sun, coloured by how many days of warning it gave. By running each orbit backward in time, I can find the moment it first became visible to telescopes and compare that with when it was actually discovered, revealing exactly where and why our detection gaps exist.

## Why it matters
Missions like DART have shown we can deflect an asteroid, but only with enough warning. Knowing where our blind spots are tells future surveys, such as NASA's NEO Surveyor, where to look, and turns planetary defence from hoping we see it in time into knowing whether we will.