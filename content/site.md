---
# =====================================================================
# SITE-WIDE TEXT
# Every piece of text that is not part of a specific section page lives here.
# Edit the values on the right of each colon. Keep the keys on the left unchanged.
# Quotes are only needed if a value contains a colon or starts with a symbol.
# =====================================================================

# --- Name slip (top-left corner of every page) ---
name: Justin Domagala-Tang                                          # large serif name
tagline_primary: Physics & Scientific Computing Undergraduate, Western University   # first line, full ink
tagline_secondary: Data Analysis, Machine Learning, Optimization & Simulation        # second line, quieter

# --- Browser tab and link previews ---
meta_title: Justin Domagala-Tang                                    # browser tab title on the landing page
meta_title_suffix: " | Justin Domagala-Tang"                        # appended to section page titles, e.g. "Faint meteors | Justin Domagala-Tang"
meta_description: Justin Domagala-Tang, physics and scientific computing undergraduate at Western University working on meteors, contrails, and planetary defence.   # search results and link previews
site_url: https://justindt.ca                                                        # the site's address once it has a domain, e.g. https://example.com (used for link previews, the canonical address, and sitemap.xml)

# --- Top-right navigation ---
nav_label: Sections                                                  # read by screen readers as the name of this navigation (not shown)
nav_about: About                                                     # link to the About page
nav_research: Research                                               # opens the dropdown (project names come from content/research/*.md)
nav_cv: CV                                                           # link to the CV page
nav_logbook: Logbook                                                 # link to the Logbook page (hidden on phones)

# --- Section pages (shared) ---
back_label: Back                                                     # button at the top of every section panel
label_designation: Designation                                       # row labels in the record table on each section page
label_discovered: Discovered
label_class: Class                                                   # institution or group
label_subclass: Subclass                                             # role within it
label_observers: Observers
label_outputs: Outputs                                               # italic run-in label before the outputs sentence
label_tools: Tools                                                   # italic run-in label before the tools sentence
figure_prefix: Fig. 1.                                               # printed before every figure caption

# --- Footer (bottom of every page) ---
footer_photography_label: See my photography                         # bottom-left link
footer_photography_url: https://www.justindtphoto.com/                 # full URL of the photography site (TBA shows "Coming soon" instead)
footer_links:                                                        # bottom-right links, in this order
  - label: Email
    url: mailto:jdomaga2@uwo.ca
  - label: LinkedIn
    url: https://linkedin.com/in/justind-t
  - label: GitHub
    url: https://github.com/JustinD-T
tba_label: Coming soon                                               # shown after any link or file still marked TBA (see to-be-added.md)
tba_title: This will be added soon                                   # tooltip on that label
theme_to_light: Light mode                                           # footer toggle text while the site is dark
theme_to_dark: Dark mode                                             # footer toggle text while the site is light

# --- Landing page hints and controls ---
hint_desktop: Move to perturb. Drag across empty space to throw a comet.   # faint hint after ~6 s without movement (mouse devices)
hint_touch_pull: Touch and drag to pull the system                   # phone hint while the switch is on Gravity
hint_touch_throw: Drag to throw a comet                              # phone hint while the switch is on Comet
hint_comet: Click and drag to throw a comet                          # shown on returning to the landing page if no comet has been thrown 20 s after arriving (not on phones)
touch_gravity: Gravity                                               # phone-only switch, left option
touch_comet: Comet                                                   # phone-only switch, right option

# --- Accessibility text (read by screen readers, not shown) ---
canvas_label: Interactive orbiting system. Use the navigation to open each section.
touch_switch_label: What a touch does
---
<!-- No body text is used from this file. Everything above is read by the build. -->
