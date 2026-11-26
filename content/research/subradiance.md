---
# =====================================================================
# RESEARCH: QUANTUM SUBRADIANCE  (URL: /research/subradiance)
# =====================================================================
body: submm                         # links to the orbiting body + ink colour (src/config/bodies.ts)
order: 3
title: Quantum subradiance
designation: 2025 RD
discovered: Sep 2025 – Apr 2026
class: Submillimetre Astronomy Lab      # institution or group ("Class" row)
subclass: Undergraduate Researcher      # your role ("Subclass" row)
observers: Dr. Martin Houde

lede: >-
  Under the right conditions a group of molecules can radiate collectively and partly
  cancel its own emission. We set out to observe that steady-state subradiance in a
  room-temperature molecular gas, testing the mechanism proposed by Houde and Rajabi (2025).

readings:
  - label: Target
    value: CH₃CN, ~331.07 GHz
  - label: Status
    value: Thermal emission detected

outputs:
  - 2nd place, Physics Undergraduate Research Conference 2026
  - 3rd place, Western Student Research Conference 2026
  - Scholars Electives research report
tools: Python, PyVISA, PySerial, optical alignment, high-vacuum systems
pdf:                                # optional full report (PDF) shown after the Outputs line, e.g. /files/research/subradiance.pdf (put the file in public/files/research/); empty hides it
pdf_link_text: Full report (PDF)    # the words shown as the link

figure:
  image:
  caption: Photo caption goes here.
---
<!-- Each "## Heading" becomes an italic run-in heading. -->

## The work
I designed and assembled the precision optics for the experiment, revising components as the setup evolved, and wrote the data processing tools used to analyse each run. Partway through, we moved the target gas from CO to CH₃CN near 331 GHz.

## Where it stands
Gas-phase thermal emission has been detected; beam-on measurements are the next step, with publication the aim if the signal holds.
