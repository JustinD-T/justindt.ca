---
# =====================================================================
# RESEARCH: CONTRAIL WINDS  (URL: /research/contrails)
# =====================================================================
body: delft                         # links to the orbiting body + ink colour (src/config/bodies.ts)
order: 2
title: Contrail winds
designation: 2026 GD
discovered: Apr – Aug 2026
class: TU Delft Aerospace Engineering   # institution or group ("Class" row)
subclass: Mitacs Globalink Visiting Researcher   # your role ("Subclass" row)
observers: Dr. Vincent Meijer, Dr. Denis Vida

lede: >-
  Contrails, the white trails behind aircraft, trap heat and rank among aviation's largest
  climate effects. Predicting which flights will create them depends on knowing the winds at
  cruising altitude, and the weather models the world relies on often get those winds wrong.
  I turned the contrails themselves into a wind sensor, and used them to correct the model.

readings:
  - label: High-altitude wind error
    value: 26% lower
  - label: Correctable error removed
    value: ~60%
  - label: Systematic bias
    value: 85% eliminated

outputs:
  - presented to the international contrail research community at the London Contrail Workshop 2026, Imperial College London
  - presented to industry partners at Boeing
  - presented to Western Physics Undergraduate Seminar about my internship experiences
  - currently working on formalized documentation, to be released on GitHub.
tools: Python, CuPy, xarray, pyproj, ERA5, ADS-B
pdf:                                # optional full report (PDF) shown after the Outputs line, e.g. /files/research/contrails.pdf (put the file in public/files/research/); empty hides it
pdf_link_text: Full report (PDF)    # the words shown as the link

figure:
  image: /images/LCC2026.jpg
  caption: Presenting my results at the London Contrail Workshop, Imperial College London, UK.
---
<!-- Each "## Heading" becomes an italic run-in heading. -->

## The work
I led the installation of a dedicated contrail-detection camera at TU Delft's NEOSAT Lab, then built a system that follows contrails across the entire sky and reads their drift as a direct measurement of the wind eight to twelve kilometres overhead. Paired with live aircraft positions, every contrail becomes a check on ERA5, the global weather reconstruction used across climate science and aviation.

## The model
I then built a machine-learning model that learns where, when, and at what altitude ERA5 gets the wind wrong, and corrects it. It runs on GPUs and accounts for the fact that each contrail measures the wind along its whole length rather than at a single point. The result cut wind error by about a quarter and nearly erased the model's built-in bias.

## Why it matters
Better winds mean better predictions of where warming contrails will form and which flights caused them, a key step toward rerouting aircraft to avoid them. The method is designed to scale across the Global Meteor Network's worldwide camera network, turning hundreds of existing sky cameras into high-altitude wind stations.