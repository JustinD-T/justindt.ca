# 02. Behaviour specification

Everything here is already implemented in `reference/orbit-prototype.html`. This document names each behaviour and constant so you can port it into `src/config/` and the `src/sky/` modules faithfully. Section 12 lists the only intentional changes from the prototype.

Units: "world units" are the simulation plane's coordinates; "px" are CSS pixels; time is seconds; angles are radians.

## 1. Projection

- The world is a plane viewed at a tilt. Constants: `COS_T = 0.74`, `SIN_T = 0.67`.
- Screen position of a world point `(x, y)` with depth `z`: `sx = ox + (x − fx)·S`, `sy = oy + ((y − fy)·COS_T − (z − fz)·SIN_T)·S`, where `S = baseS · zoom` and `(ox, oy, fx, fy, fz, zoom)` is the camera.
- Inverse (ignoring depth), used for the cursor and comet spawning: `x = fx + (sx − ox)/S`, `y = fy + (sy − oy)/(S·COS_T)`.
- Depth is a softened gravity potential: `z(x, y) = −600 · Σ mᵢ / √(rᵢ² + 1600)` over all bodies, plus active comets (mass 0.6, softening 900 instead of 1600) and the cursor (mass 1.6 for mouse, 2.6 for touch, softening 1600). The cursor term is multiplied by a weight `cw` (section 6).

## 2. Layout

### Grid (full screen, square cells, whole columns)
- Target cell size: 46 px when viewport width > 760, else 34 px.
- Columns `n = max(6, round(W / target))`; cell size `c = W / n` so whole columns span the width exactly.
- Vertical offset `off = (H mod c) / 2`, so partial rows split evenly top and bottom. Rows start 4 cells above `off` and continue 8 rows past the screen so wells never expose an edge.
- Grid points are fixed at landing-screen positions and mapped onto the plane: `wx = (sx − LAND.ox)/baseS`, `wy = (sy − LAND.oy)/(baseS·COS_T)`, then projected with depth `z(wx, wy)`. They dent with gravity and zoom with the camera.
- Each line is sampled 4 times per cell.
- Stroke: 1 px, colour `grid`, radial gradient from the screen centre to `0.62 · √(W² + H²)`, alpha `0.26 · (1 − 0.55·zoomT)` at the centre falling to 45% of that at the edge.
- **Knockouts:** grid lines must never cross header or footer text. Compute padded rectangles (8 px left/right, 6 px top/bottom) around every nav link and every footer link/button, and clip them out with an even-odd clip before stroking. Recompute on resize and after fonts load. On phones, skip the footer knockouts while a section is open (the footer is hidden then). Elements opt in with a `data-grid-knockout` attribute rather than a hard-coded selector list.

### Name slip
- One panel-coloured block (alpha 0.74) containing the name and two tagline lines. It hangs from the top-left corner: its left and top edges sit at the viewport edge, and internal padding keeps the name on the same margin as the footer text (header padding: 28 px desktop, 18 px phone; top padding 22 px plus the safe-area inset).
- Right padding 18 px (10 px on phones), bottom padding 4 px.
- Width snaps to whole grid cells: `ceil(naturalWidth / c) · c`, capped so it ends at least 8 px before the nav's left edge. Height snaps to the first horizontal grid line at or below the content's bottom minus 4 px.
- Type: name in Old Standard TT, 34 px desktop and 19.5 px phone, never wrapping; tagline 14 px Libre Franklin, line-height 1.38, first line full ink at weight 500, second line ink at 72% alpha. On desktop each tagline line stays on one row; on phones they wrap.

### Landing camera and scale
- Available band: from the slip's bottom + 10 px down to the footer's top (or the phone touch switch's top, if higher) − 10 px.
- Landing centre: `LAND.ox = W/2`, `LAND.oy` = middle of that band.
- `baseS = min(0.47·W, 0.5·bandHeight / COS_T) / 435`.

## 3. Bodies

Ten bodies, defined in `src/config/bodies.ts`. Text (names, designations) comes from content; everything else lives in config. `size` and `minPx` below are the prototype's base values, which are then multiplied by `BODY_SCALE = 1.25`.

| id | type | ink role | orbit R | phase | mass | size | minPx | section animation |
|---|---|---|---|---|---|---|---|---|
| about | about | about | 0 (fixed centre) | n/a | 6 | 24 | 11 | sphere |
| wmg | research | wmg | 125 | 0.3 | 1 | 9 | 5.5 | meteors |
| submm | research | submm | 175 | 2.4 | 1 | 9 | 5.5 | haze |
| delft | research | delft | 225 | 4.4 | 1 | 9 | 5.5 | wind |
| pha | research | pha | 275 | 1.3 | 1 | 9 | 5.5 | flybys |
| cv | cv | cv | 320 | 3.5 | 0.8 | 8 | 5 | sphere |
| skylark | log | log | 360 | 0.9 | 0.4 | 5 | 3.4 | satellites |
| quantum | log | log | 360 | 0.9 + π | 0.4 | 5 | 3.4 | sphere |
| cfs | log | log | 400 | 2.2 | 0.4 | 5 | 3.4 | sphere |
| vsa | log | log | 400 | 2.2 + π | 0.4 | 5 | 3.4 | sphere |

- Bodies sharing an orbit sit opposite each other, so they never meet.
- Screen radius: `max(size · baseS · zoom, minPx)`. Spacing radius in world units: `worldR = max(size, minPx / baseS)`.
- Log bodies open `/logbook#<id>`. The animation for a log view depends on the entry: `skylark` shows satellites, others show the sphere.

## 4. Simulation

- Frame step: `raw = min(Δt, 1/30)`. Time scale eases toward 1 (idle), 0.35 (a body hovered), or 0.25 (section open) at rate 4: `v += (target − v)·(1 − e^(−rate·Δt))`. Integrate 3 substeps of `raw · timeScale / 3` using semi-implicit Euler.
- Angular speed: `ω = 0.26 · (125 / R)^0.5` (near-equal speeds keep bodies spread out).
- Each orbiting body follows a moving target on its home circle, phase advancing by `ω·dt`:
  - Spring: `a = K·(target − p) + C·(targetVelocity − v)`, `K = 2.2`, `C = 3.0` (critically damped).
  - Entry damping: for the first 2.6 s after a body's start, `C` eases linearly from 4.6 down to 3.0.
- Cursor pull (landing only, while active): `a += d · F / (|d|² + 1600)^1.5`, `F = 2.4e6` for mouse, `5.5e6` for touch.
- Comet pull on bodies (non-burning comets): `F = 3.2e6`, softening 1600.
- Short-range repulsion between bodies (comets excluded), measured in screen metric (`dy` scaled by `COS_T`): range `16 + worldR(a) + worldR(b)`; acceleration magnitude `420 · (1 − r/range)² / r` along the separation.
- Hard separation after integration: 2 iterations over all pairs, screen metric, minimum distance `worldR(a) + worldR(b) + 6/baseS`. Push apart along the normal (converting back to world by dividing the y component by `COS_T`), split 50/50, except the central body never moves. Cancel closing velocity along the normal.

### Entry animation
- Each orbiting body starts 950 world units beyond its home position along the outward direction, offset by −0.45 × 950 along its tangent so it arrives at an angle, with initial velocity equal to its orbital velocity.
- Start delay: `0.15 + 0.11·index` seconds. Under reduced motion: no offset and no delay.
- The name slip and nav fade in over 1.2 s, after delays of 1.6 s and 2.0 s.

## 5. Interaction

- **Hover (mouse):** nearest body within `screenRadius + 14` px. Draws an ink ellipse (radii r+7 and r+5.5, rotated 0.4, open from 0.15 to 2π − 0.1) plus a leader line (16 px diagonal up and out, then 8 px horizontal), the designation in Old Standard TT 16 px in the body's ink, and the name below in Libre Franklin 13 px at 75% ink. Flip to the left when the body is within 230 px of the right edge. Research bodies always show their ellipse at 35% alpha; hover raises it to 90% with 1.3 px width.
- **Click a body:** navigate to its section (section 8).
- **Drag across empty space:** after 12 px of movement, enter aiming (cursor pull switches off). Draw a dashed aim line (3/5 px dashes, 45% ink) from start to pointer with a small arrowhead and a start dot. Releasing after more than 20 px throws a comet.
- **Phones only** (`(pointer: coarse) and (max-width: 760px)`): a bordered two-option switch, "Gravity" (default) and "Comet", centred 82 px above the bottom safe area. Gravity: a held finger is a cursor mass and dragging never aims. Comet: dragging aims and throws. The active option is filled with ink and its text set in the background colour. The switch hides while a section is open. Tablets and touch laptops behave like desktop: hold to pull, drag across empty space to throw.
- **Cancelled touches** (`pointercancel`) still throw a comet from the last known position. Use pointer capture on the canvas.
- **Idle hint:** after 6 s on the landing view with no pointer movement, fade in the hint (from content) in a panel slip; it disappears for good after the first movement. On phones the text follows the switch mode.
- **Research dropdown:** opens on hover on hover-capable devices and on click or tap everywhere. Each item has a 16 px ink swatch line in that project's ink, its title, and its designation in Old Standard TT. The header layer sits above the section panel so the menu is never covered.
- **Keyboard:** all navigation is reachable by Tab; Escape closes the menu and, in a section, returns to the landing view.

## 6. Comets

- Spawn at the drag start, with velocity `(end − start)` in world units × 1.8. At most 3 comets; spawning a fourth removes the oldest.
- Motion: gravity from every body, `F = 1.5e6 · m`, softening 400. Comets do not feel the cursor.
- Lifetime: a fixed 14 s (`life` falls by `dt/14`). Fade with `min(1, life·4)`.
- Stuck detection: if a comet stays within `14/baseS` world units of the surface of the same orbiting body for more than 1.8 s, its life drains an extra 5 per second (it burns within about 0.2 s more). The counter decays at 1.5× speed when it leaves.
- Contact with the central body burns it instantly. Contact with an orbiting body reflects it off the surface (velocity component into the surface reversed with factor 1.6 total).
- Burning: 0.5 s; draw an expanding ink ring (radius 3 → 21 px, alpha falling from 80%) while the tail shrinks by 2 points per frame.
- Trail: last 46 screen positions, 1.8 px wide, alpha ramping from 0 at the tail to 90% × fade at the head; head dot 3.2 px radius.
- Cursor dent weight for drawing a comet: `cw = clamp(age − 1, 0, 1)`, so the cursor's dent is ignored for 1 s after release, then eased in over 1 s. This prevents a visual jump when the mouse moves right after a throw.
- Opening a section clears all comets.

## 7. Rendering

- Device pixel ratio capped at 2.
- **Body shading** (radial gradient from the upper left at 35% of the radius): stop 0 is the ink mixed toward white by 0.42 in dark mode or 0.2 in light mode; stop 0.55 is the pure ink; stop 1 is the ink mixed toward black by 0.22. These live in `design/tokens.json` under `bodyShading`.
- All bodies fade with `1 − zoomT` while a section opens.
- Draw order per frame: grid, comets, bodies, aim line, section object.

## 8. Sections (zoom view)

- Camera targets: wide screens (> 760 px) put the object at `(0.2·W, 0.54·H)`; phones at `(W/2, 0.25·H)`. Zoom 4.5. Camera and `zoomT` ease at rate 3.2. Landing target: `LAND` centre, zoom 1.
- Object radius `R`: wide `min(0.1·W, 0.22·H)`; phones `min(0.2·W, 0.085·H)`.
- Rotation: auto 0.22 rad/s around the vertical axis unless dragging; drag rotates 0.008 rad per px on both axes; initial tilt −0.4.
- Click outside the object's extent (`R ×` extent below) returns to the landing view. Dragging never exits.

| Animation | Extent | Description |
|---|---|---|
| sphere | 1.2 | Fibonacci sphere of 700 points, square dots sized and faded by depth |
| meteors | 1.5 | Sphere plus meteors: spawn about 4 per second on a shell at radius 1.9, heading inward with a random tangential component (0.5), speed 1.1·R per second; drawn as a line from the head back 0.28 along the velocity; flash for 0.3 s on reaching radius 1.03; removed beyond 2.4 |
| haze | 1.4 | 240 soft blobs from a Gaussian cloud (σ = 0.45), blob radius 0.08 to 0.22·R scaled by depth, alpha `0.10 + 0.07·sin(0.7t + phase)`, drawn from a pre-rendered radial sprite; plus a sparse sphere (every 5th point, scale 0.85, 35% alpha) |
| wind | 1.6 | 300 streaks in a slab x, z ∈ [−1.3, 1.3] on three layers (y = −0.3, 0, 0.3, jitter ±0.06); field `u = 0.55 + 0.3·sin(1.7z + 0.15t) + 0.35y`, `w = 0.22·cos(1.4x + 0.25t)`; advect at 0.6×, wrap at the edges; streak length 0.16 × velocity; plus a base outline at y = 0.45 at 25% alpha |
| flybys | 1.7 | Small sphere (every 2nd point, scale 0.32) and 5 near-straight flyby tracks: impact parameters 0.42 + 0.22·i, bent toward Earth by `1 − 0.3/(1 + s²)`, dotted (2/4 px), with a dot moving along each at 0.35 to 0.6 units per second over s ∈ [−2.4, 2.4], looping |
| satellites | 1.8 | Sphere plus 3 inclined circular orbits at radii 1.3, 1.46, 1.62, drawn at 30% alpha, each with a 5 px square satellite moving at 0.9, 0.7, 0.5 rad/s |

- Light mode visibility: section animations use each ink mixed toward `ink` by `lightObjectInkMix` (0.6), multiply alpha by 1.8, use 1.4 px lines, and the haze sprite is built from the mixed ink with alpha × 1.15.

### Panel
- Desktop: from `40vw + 8px` to 28 px from the right edge, 78 px below the top (plus safe area), max height `100% − 150px`, scrolls internally. Padding 26/28/30 px, radius 3 px, panel colour at 86% alpha. Opens with a 0.5 s fade and a 16 px slide from the right, delayed 0.35 s after the zoom starts.
- At ≥ 1100 px, two columns (1.5fr / 1fr, 30 px gap). Left: the lede (16 px), run-in paragraphs (italic Old Standard TT 16 px heading, then text), any CV PDF sentence, then the figure. Right: the record table (Designation in the section's ink and Old Standard TT 15 px; Discovered; Class, the institution; Subclass, the role, if present; Observers if present) with rules in the section's ink at 45%, the readings table directly beneath sharing the bottom rule, then the Outputs sentence and the Tools sentence (13 px, run-in labels).
- Below 1100 px: one column in the same order, record table first.
- Phones: a bottom sheet with 12 px side and bottom margins, max height 60%. The footer hides while it is open.
- Figure: a 4:3 print with a 6 px margin and a 1 px outline offset 5 px, caption in Old Standard TT 14 px prefixed by the content's figure prefix. Show the image if the content provides one; otherwise a flat ink-tinted placeholder.
- Logbook: entries laid out like resume lines, with the title (Old Standard TT 17 px) left and dates (12.5 px, tabular numerals) right on one line, the role in italics below, then one 14 px line of detail. Thin rules separate entries. The entry from the URL hash is underlined and scrolled into view only if not already visible.

## 9. Theme

- Dark is the default for every visitor. The footer button switches modes; the choice is stored in `localStorage` under `orbit-theme` (wrap access in try/catch).
- Mode is a class on `<html>` (`mode-dark` or `mode-light`), set in the static HTML to `mode-dark` and corrected by an inline script before first paint, so there is no flash.
- The canvas re-reads colours from CSS variables whenever the mode changes.

## 10. Footer and header

- Header: the name slip on the left, nav on the right with links About, Research (dropdown), CV, Logbook (Logbook hidden at ≤ 760 px). Each nav link has a 1 px underline in its section's colour (Research uses ink at 35%).
- Footer: photography link bottom-left; Email, LinkedIn, GitHub, and the theme button bottom-right; 13 px (12 px on phones), ink at 62%, 1 px underlines at 25%. No background.

## 11. Accessibility and performance (requirements)

- Respect `prefers-reduced-motion`: no entry animation, slower idle time scale (0.4), no auto-rotation, and comets disabled.
- Pause the frame loop when the tab is hidden (`visibilitychange`).
- The canvas has an aria-label from content; all content is in the page HTML.
- Visible focus styles on every control. Colour contrast for body text at WCAG AA in both modes.
- Lighthouse targets: Performance ≥ 90 on mobile, Accessibility ≥ 95, Best Practices ≥ 95, SEO ≥ 95.

## 12. Intentional changes from the prototype

1. Real URLs and pre-rendered pages instead of `#hash` views (see `01-BRIEF.md`).
2. All text from `content/`; all colours from `design/tokens.json`.
3. Figure images supported when provided.
4. Fonts self-hosted instead of loaded from Google Fonts.
5. Grid knockouts driven by a `data-grid-knockout` attribute instead of selectors.
6. Reduced-motion and hidden-tab behaviour from section 11 (the prototype only partly handles these).
