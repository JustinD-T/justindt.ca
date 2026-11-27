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
  Normally, every molecule in a gas gives off light on its own. Quantum mechanics predicts
  something stranger: under the right conditions, molecules can act together and partly
  cancel out their own glow. This effect, called subradiance, has been studied in carefully
  engineered laboratory systems. We set out to catch it in an ordinary room-temperature gas,
  putting a new theory by Houde and Rajabi (2025) to its first experimental test.

readings:
  - label: Signal
    value: Faint microwave glow of CH₃CN gas
  - label: Milestone
    value: First emission detected
  - label: Recognition
    value: 2 conference podium finishes

outputs:
  - 2nd place, Physics Undergraduate Research Conference 2026
  - 3rd place, Western Student Research Conference 2026
  - Scholars Electives research report
tools: Python, PyVISA, PySerial, optical alignment, high-vacuum systems
pdf: /files/research/subradiance.pdf                                # optional full report (PDF) shown after the Outputs line, e.g. /files/research/subradiance.pdf (put the file in public/files/research/); empty hides it
pdf_link_text: Full report (PDF)    # the words shown as the link

figure:
  image: /images/WSRC2025.jpg
  caption: Presenting my work at the Western Student Research Conference, where it placed 3rd.
---
<!-- Each "## Heading" becomes an italic run-in heading. -->

## The work
I designed and built the precision optics that steer and focus the faint signal, refining each component as the experiment evolved, and wrote the software used to control the instruments and analyse every run. I was trusted to run the lab independently in the lead researcher's absence. Partway through, we switched the target molecule from carbon monoxide to methyl cyanide (CH₃CN), whose stronger signal near 331 GHz gave the experiment a better chance of success.

## Where it stands
We have detected the gas's natural glow, the essential first step that confirms the instrument can see the molecules at all. The next stage is to drive the gas with an external beam and look for the telltale dimming that subradiance predicts, with publication the goal if the signal holds.