// Simulation constants (02-SPEC.md sections 1, 4 and 6). Final values: do not retune without the owner's approval.
// Units: world units (simulation plane), seconds, radians. "Softening" values are squared distances in world units².

// ---- Projection (spec 1) ----

// Cosine of the view tilt; squashes the plane's y axis on screen (unitless)
export const COS_T = 0.74;
// Sine of the view tilt; turns depth z into screen y (unitless)
export const SIN_T = 0.67;
// Scale of the gravity-well depth: z = −DEPTH_SCALE · Σ m / √(r² + softening) (world units)
export const DEPTH_SCALE = 600;
// Softening of each body's well in the depth field (world units²)
export const BODY_DEPTH_SOFTENING = 1600;
// Mass a live comet contributes to the depth field (body-mass units)
export const COMET_DEPTH_MASS = 0.6;
// Softening of a comet's well in the depth field (world units²)
export const COMET_DEPTH_SOFTENING = 900;
// Mass the mouse cursor contributes to the depth field (body-mass units)
export const CURSOR_DEPTH_MASS_MOUSE = 1.6;
// Mass a touching finger contributes to the depth field (body-mass units)
export const CURSOR_DEPTH_MASS_TOUCH = 2.6;
// Softening of the cursor's well in the depth field (world units²)
export const CURSOR_DEPTH_SOFTENING = 1600;

// ---- Frame stepping (spec 4) ----

// Longest frame step the simulation accepts, so a stalled tab never jumps (s)
export const MAX_FRAME_DT = 1 / 30;
// Integration substeps per frame (count)
export const SUBSTEPS = 3;
// Time scale when nothing is hovered and no section is open (multiplier)
export const TIME_SCALE_IDLE = 1;
// Idle time scale when the visitor prefers reduced motion (02-SPEC.md section 11) (multiplier)
export const TIME_SCALE_IDLE_REDUCED = 0.4;
// Time scale while a body is hovered (multiplier)
export const TIME_SCALE_HOVER = 0.35;
// Time scale while a section is open (multiplier)
export const TIME_SCALE_SECTION = 0.25;
// Rate at which the time scale eases toward its target (1/s)
export const TIME_SCALE_RATE = 4;

// ---- Orbits (spec 4) ----

// Angular speed at the reference radius (rad/s)
export const OMEGA_BASE = 0.26;
// Reference orbit radius for OMEGA_BASE (world units)
export const OMEGA_REF_RADIUS = 125;
// Exponent of (OMEGA_REF_RADIUS / R) in the angular speed; 0.5 keeps speeds near-equal so bodies stay spread (unitless)
export const OMEGA_EXPONENT = 0.5;
// Spring stiffness pulling each body toward its moving orbit target (1/s²)
export const SPRING_K = 2.2;
// Spring damping once settled; with SPRING_K this is critically damped (1/s)
export const SPRING_C = 3.0;
// Spring damping at the start of the entry glide, easing linearly to SPRING_C (1/s)
export const ENTRY_SPRING_C = 4.6;
// How long the entry damping takes to ease down to SPRING_C (s)
export const ENTRY_DAMPING_TIME = 2.6;

// ---- Forces between things (spec 4) ----

// Cursor pull strength on bodies for a mouse (world units⁴/s²)
export const CURSOR_PULL_MOUSE = 2.4e6;
// Cursor pull strength on bodies for a touch (world units⁴/s²)
export const CURSOR_PULL_TOUCH = 5.5e6;
// Softening of the cursor pull (world units²)
export const CURSOR_PULL_SOFTENING = 1600;
// Pull of a live comet on each body (world units⁴/s²)
export const COMET_PULL_ON_BODIES = 3.2e6;
// Softening of the comet pull on bodies (world units²)
export const COMET_PULL_SOFTENING = 1600;
// Extra range added to the two spacing radii for body–body repulsion (world units)
export const REPULSION_RANGE_PAD = 16;
// Strength of the short-range body–body repulsion (world units²/s²)
export const REPULSION_STRENGTH = 420;
// Passes of the hard separation pass per substep (count)
export const SEPARATION_ITERATIONS = 2;
// Minimum on-screen gap kept between bodies (px; divided by baseS to get world units)
export const SEPARATION_GAP_PX = 6;

// ---- Entry glide (spec 4) ----

// How far beyond its home position each body starts, along the outward direction (world units)
export const ENTRY_DISTANCE = 950;
// Tangential offset of the start point as a fraction of ENTRY_DISTANCE, so bodies arrive at an angle (unitless)
export const ENTRY_TANGENT_OFFSET = 0.45;
// Delay before the first body (index 0) starts (s)
export const ENTRY_DELAY_BASE = 0.15;
// Extra delay per body index (s)
export const ENTRY_DELAY_STEP = 0.11;

// ---- Comets (spec 6) ----

// Throw velocity per world unit of drag (1/s)
export const COMET_THROW_SCALE = 1.8;
// Most comets alive at once; a new throw removes the oldest (count)
export const MAX_COMETS = 3;
// Gravity of each body on a comet, multiplied by the body's mass (world units⁴/s²)
export const COMET_GRAVITY = 1.5e6;
// Softening of body gravity on comets (world units²)
export const COMET_GRAVITY_SOFTENING = 400;
// Fixed comet lifetime (s)
export const COMET_LIFETIME = 14;
// Comet fade: alpha = min(1, life · COMET_FADE_RATE), where life runs 1 → 0 (unitless)
export const COMET_FADE_RATE = 4;
// A comet this close to a body's surface counts as resting on it (px; divided by baseS)
export const COMET_STUCK_DISTANCE_PX = 14;
// Time resting on the same body before the comet starts burning out (s)
export const COMET_STUCK_TIME = 1.8;
// Extra life drained per second once stuck (life units/s; life starts at 1)
export const COMET_STUCK_DRAIN = 5;
// How much faster the stuck counter decays than it builds when the comet leaves (multiplier)
export const COMET_STUCK_DECAY = 1.5;
// Contact radius padding around a body for comet collisions (px; divided by baseS)
export const COMET_CONTACT_PAD_PX = 3;
// Bounce: the inward velocity component is reflected with this total factor (unitless)
export const COMET_BOUNCE = 1.6;
// Length of the burn-up animation (s)
export const COMET_BURN_TIME = 0.5;
// Comets further than this from the centre are removed (world units)
export const COMET_REMOVE_DISTANCE = 2600;
// After a throw the cursor's dent is ignored for this long, then eased in over the same span (s)
export const COMET_CURSOR_DELAY = 1;
