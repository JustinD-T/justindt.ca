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
  Contrails drift with the upper-tropospheric wind, so a camera watching them is quietly
  measuring it. Weather reanalyses like ERA5 often get those winds wrong, and that error
  matters for predicting which flights form warming contrails.

readings:
  - label: Wind RMSE
    value: 2.50 → 1.84 m/s
  - label: Error above noise floor
    value: ~60% removed
  - label: Mean bias
    value: +0.65 → +0.10 m/s

outputs:
  - presented at the London Contrail Workshop 2026
tools: Python, CuPy, xarray, pyproj, ERA5, ADS-B
pdf:                                # optional full report (PDF) shown after the Outputs line, e.g. /files/research/contrails.pdf (put the file in public/files/research/); empty hides it
pdf_link_text: Full report (PDF)    # the words shown as the link

figure:
  image:
  caption: Photo caption goes here.
---
<!-- Each "## Heading" becomes an italic run-in heading. -->

## The work
I installed a contrail detection camera at the NEOSAT Lab, tracked contrails across all-sky imagery with robust line fitting, and turned their drift into wind measurements. Those feed a Gaussian-process model that learns ERA5’s wind bias across space, altitude, and time.

## The model
A separable Matérn kernel with exact Cholesky inference, GPU-accelerated, treating each observation as an average along the contrail’s path.
