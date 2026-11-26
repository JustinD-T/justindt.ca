// Layout, grid and camera constants (02-SPEC.md sections 2 and 8). Final values: do not retune without approval.
// CSS media queries cannot import these; where CSS repeats a breakpoint it says so in a comment.

// ---- Breakpoints ----

// Widths at or below this are laid out as phones (px); CSS uses max-width: 760px / min-width: 761px
export const PHONE_MAX_WIDTH = 760;
// Media query for the phone touch switch: coarse pointer on a phone-width screen
export const PHONE_TOUCH_QUERY = "(pointer: coarse) and (max-width: 760px)";

// ---- Canvas ----

// Highest device pixel ratio the canvas renders at (ratio)
export const MAX_DPR = 2;

// ---- Grid (spec 2) ----

// Target grid cell size on wide screens (px)
export const GRID_CELL_WIDE = 46;
// Target grid cell size on phones (px)
export const GRID_CELL_PHONE = 34;
// Fewest grid columns on any screen (count)
export const GRID_MIN_COLUMNS = 6;
// Grid rows drawn above the first visible row, so wells never expose an edge (count)
export const GRID_ROWS_ABOVE = 4;
// Rows added to the visible count, drawn past the screen (count; starts GRID_ROWS_ABOVE higher, so about 4 extend below)
export const GRID_ROWS_EXTRA = 8;
// Line samples per cell, so dented lines curve smoothly (count)
export const GRID_SAMPLES_PER_CELL = 4;
// Horizontal padding of each grid knockout around header and footer text (px)
export const KNOCKOUT_PAD_X = 8;
// Vertical padding of each grid knockout around header and footer text (px)
export const KNOCKOUT_PAD_Y = 6;

// ---- Name slip (spec 2) ----

// Slip padding to the right of the text (px). Phones use the full-width header band instead (DECISIONS.md L1)
export const SLIP_PAD_RIGHT_WIDE = 18;
// Slip padding below the text before snapping (px)
export const SLIP_PAD_BOTTOM = 4;
// Minimum gap kept between the slip's right edge and the nav (px)
export const SLIP_NAV_GAP = 8;
// The slip's bottom snaps to the first grid line at or below the content bottom minus this (px)
export const SLIP_SNAP_SLACK = 4;

// ---- Landing camera (spec 2) ----

// Gap between the landing band and the slip above / footer below (px)
export const BAND_GAP = 10;
// The outermost orbit fits within this fraction of the viewport width (fraction)
export const LANDING_WIDTH_FRACTION = 0.47;
// ...and within this fraction of the band height, before the tilt correction (fraction)
export const LANDING_HEIGHT_FRACTION = 0.5;
// World radius that must fit the landing band: the outermost orbit plus margin (world units)
export const LANDING_FIT_RADIUS = 435;

// ---- Responsive fit (M1.9, docs/DECISIONS.md L3 and L4) ----

// Gap kept between the slip's bottom and a section panel that would otherwise overlap it (px)
export const PANEL_SLIP_GAP = 12;
// Screens this short or shorter (and wider than a phone) hide the footer in a section, like phones do (px)
export const SHORT_MAX_HEIGHT = 500;
// Gap kept between the section object's extent and the slip above / footer or bottom sheet below (px)
export const OBJECT_BAND_GAP = 12;

// ---- Section camera (spec 8) ----

// Camera zoom with a section open (multiplier)
export const SECTION_ZOOM = 4.5;
// Rate at which the camera and zoom progress ease toward their targets (1/s)
export const CAMERA_RATE = 3.2;
// Object centre on wide screens, as fractions of the viewport width and height
export const SECTION_ANCHOR_WIDE = { x: 0.2, y: 0.54 } as const;
// Object centre on phones, as fractions of the viewport width and height
export const SECTION_ANCHOR_PHONE = { x: 0.5, y: 0.25 } as const;
// Object radius on wide screens: min(width · w, height · h) (fractions)
export const OBJECT_RADIUS_WIDE = { w: 0.1, h: 0.22 } as const;
// Object radius on phones: min(width · w, height · h) (fractions)
export const OBJECT_RADIUS_PHONE = { w: 0.2, h: 0.085 } as const;
