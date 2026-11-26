// Draw-only constants: alphas, line widths, annotation geometry (02-SPEC.md sections 2, 5, 6 and 7). Final values.
// Colours themselves never live here; they come from design/tokens.json through CSS custom properties.

// ---- Grid (spec 2) ----

// Grid alpha at the screen centre on the landing view (alpha)
export const GRID_ALPHA = 0.26;
// Fraction of the grid alpha removed when a section is fully open (fraction)
export const GRID_ZOOM_FADE = 0.55;
// Grid alpha at the gradient's edge, relative to the centre (fraction)
export const GRID_EDGE_ALPHA = 0.45;
// Radius of the grid's radial fade, as a fraction of the screen diagonal (fraction)
export const GRID_FADE_RADIUS = 0.62;
// Grid line width (px)
export const GRID_LINE_WIDTH = 1;

// ---- Bodies (spec 7) ----

// Shading highlight centre, offset up and left by this fraction of the radius (fraction)
export const BODY_HIGHLIGHT_OFFSET = 0.35;
// Inner radius of the shading gradient, as a fraction of the radius (fraction)
export const BODY_HIGHLIGHT_INNER = 0.1;
// Mixing endpoints for the shading highlight and rim (r, g, b). Pure white and black are maths, not palette colours.
export const SHADE_TOWARD_LIGHT = "255,255,255";
export const SHADE_TOWARD_DARK = "0,0,0";

// ---- Plate-style ink ring around research bodies and the hovered body (spec 5) ----

// Ring radii beyond the body radius, horizontal and vertical (px)
export const RING_PAD_X = 7;
export const RING_PAD_Y = 5.5;
// Ring rotation (rad)
export const RING_ROTATION = 0.4;
// The ring is open: it starts at this angle and stops this short of a full turn (rad)
export const RING_START = 0.15;
export const RING_END_GAP = 0.1;
// Ring alpha and width when idle (research bodies) and when hovered
export const RING_ALPHA_IDLE = 0.35;
export const RING_ALPHA_HOVER = 0.9;
export const RING_WIDTH_IDLE = 1;
export const RING_WIDTH_HOVER = 1.3;

// ---- Hover annotation (spec 5) ----

// Flip the annotation to the left when the body is within this distance of the right edge (px)
export const ANNOTATION_FLIP_MARGIN = 230;
// Leader start, beyond the body radius horizontally and above it vertically (px)
export const LEADER_START_X = 6;
export const LEADER_START_Y = 4;
// Leader runs this far diagonally up and out, then this far horizontally (px)
export const LEADER_DIAGONAL = 16;
export const LEADER_TAIL = 8;
// Leader alpha (alpha) and width (px; equals the hovered ring width, which the prototype inherited)
export const LEADER_ALPHA = 0.9;
export const LEADER_WIDTH = 1.3;
// Text starts this far past the leader's bend (px)
export const ANNOTATION_TEXT_GAP = 12;
// Designation baseline offset from the leader end, and the name's offset below it (px)
export const ANNOTATION_DESIGNATION_DY = -1;
export const ANNOTATION_NAME_DY = 16;
// Canvas fonts for the designation and name (CSS font shorthand; the families are the self-hosted fonts)
export const ANNOTATION_DESIGNATION_FONT = '16px "Old Standard TT", Georgia, serif';
export const ANNOTATION_NAME_FONT = '13px "Libre Franklin", Arial, sans-serif';
// Name alpha (alpha)
export const ANNOTATION_NAME_ALPHA = 0.75;

// ---- Comets (spec 6) ----

// Trail length in frames (count), width (px), and alpha at the head (alpha)
export const COMET_TRAIL_LENGTH = 46;
export const COMET_TRAIL_WIDTH = 1.8;
export const COMET_TRAIL_ALPHA = 0.9;
// Head dot radius (px)
export const COMET_HEAD_RADIUS = 3.2;
// Burn-up ring: start radius and growth (px), starting alpha, width (px)
export const BURN_RING_START = 3;
export const BURN_RING_GROWTH = 18;
export const BURN_RING_ALPHA = 0.8;
export const BURN_RING_WIDTH = 1.2;
// Trail points removed per frame while burning (count)
export const BURN_TRAIL_SHRINK = 2;

// ---- Aim line (spec 5) ----

// Dash pattern (px), alpha (alpha), and width (px; the prototype inherited 1 from the last research ring)
export const AIM_DASH: readonly number[] = [3, 5];
export const AIM_ALPHA = 0.45;
export const AIM_WIDTH = 1;
// Start dot radius (px) and alpha
export const AIM_DOT_RADIUS = 2.6;
export const AIM_DOT_ALPHA = 0.8;
// Arrowhead length back along the line and half-width (px), and alpha
export const AIM_ARROW_LENGTH = 9;
export const AIM_ARROW_HALF_WIDTH = 5;
export const AIM_ARROW_ALPHA = 0.6;
