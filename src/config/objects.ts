// Section animation constants (02-SPEC.md section 8). Final values: do not retune without approval.
// Lengths are in units of the object radius R unless marked px; times in seconds; angles in radians.
import type { AnimationKind } from "./bodies.ts";

// ---- Shared ----

// Below this zoom progress the section object is not drawn (fraction)
export const OBJECT_MIN_ZOOM = 0.02;
// Line width for object strokes in dark and light mode (px)
export const OBJECT_LINE_WIDTH = 1;
export const OBJECT_LINE_WIDTH_LIGHT = 1.4;
// Light mode multiplies object alpha by this so it stays visible on pale paper (multiplier)
export const OBJECT_LIGHT_ALPHA = 1.8;
// Clicking farther than R × extent from the object's centre returns to the landing view (multiplier)
export const OBJECT_EXTENT: Readonly<Record<AnimationKind, number>> = {
	sphere: 1.2,
	meteors: 1.5,
	haze: 1.4,
	wind: 1.6,
	flybys: 1.7,
	satellites: 1.8,
};

// ---- Fibonacci sphere ----

// Points on the sphere (count) and the golden-angle step between them (rad)
export const SPHERE_POINTS = 700;
export const SPHERE_GOLDEN_ANGLE = 2.39996;
// Dot alpha = alpha · (base + range · depth), depth 0 at the back and 1 at the front (fractions)
export const DOT_ALPHA_BASE = 0.15;
export const DOT_ALPHA_RANGE = 0.75;
// Dot size = size · (base + range · depth) (fractions of the dot size, px)
export const DOT_SIZE_BASE = 0.6;
export const DOT_SIZE_RANGE = 1.3;
// Plain sphere alpha (fraction)
export const SPHERE_ALPHA = 0.85;

// ---- Meteors (wmg) ----

// Sphere alpha under the meteors (fraction)
export const METEORS_SPHERE_ALPHA = 0.8;
// Average spawns per second (1/s)
export const METEOR_SPAWN_RATE = 4;
// Spawn shell radius (R)
export const METEOR_SPAWN_RADIUS = 1.9;
// Random tangential component mixed into the inward heading (fraction)
export const METEOR_TANGENT = 0.5;
// Speed (R/s)
export const METEOR_SPEED = 1.1;
// Streak length back along the velocity (R)
export const METEOR_TAIL = 0.28;
// Streak alpha (fraction)
export const METEOR_ALPHA = 0.85;
// Radius at which a meteor flashes and ends (R)
export const METEOR_HIT_RADIUS = 1.03;
// Flash duration (s), dot radius (px), and alpha per second of remaining flash (1/s)
export const METEOR_FLASH_TIME = 0.3;
export const METEOR_FLASH_RADIUS = 2.5;
export const METEOR_FLASH_ALPHA = 3;
// Meteors beyond this radius are removed (R)
export const METEOR_REMOVE_RADIUS = 2.4;

// ---- Haze (submm) ----

// Blob count (count) and Gaussian spread of the cloud (R)
export const HAZE_BLOBS = 240;
export const HAZE_SIGMA = 0.45;
// Blob radius range (R), scaled by 1 + depth · HAZE_DEPTH_SCALE
export const HAZE_SIZE_MIN = 0.08;
export const HAZE_SIZE_MAX = 0.22;
export const HAZE_DEPTH_SCALE = 0.25;
// Blob alpha = base + amplitude · sin(frequency · t + phase) (fractions, rad/s)
export const HAZE_ALPHA_BASE = 0.1;
export const HAZE_ALPHA_AMPLITUDE = 0.07;
export const HAZE_ALPHA_FREQUENCY = 0.7;
// Pre-rendered radial blob sprite size (px)
export const HAZE_SPRITE_SIZE = 64;
// Light mode: sprite ink mixed toward ink by this (owner ruling: prototype's 0.4, not the spec's 0.6) and alpha × this
export const HAZE_LIGHT_INK_MIX = 0.4;
export const HAZE_LIGHT_ALPHA = 1.15;
// Sparse sphere inside the haze: every Nth point (count), scale (R), alpha (fraction), dot size (px)
export const HAZE_SPHERE_EVERY = 5;
export const HAZE_SPHERE_SCALE = 0.85;
export const HAZE_SPHERE_ALPHA = 0.35;
export const HAZE_SPHERE_DOT = 0.9;

// ---- Wind (delft) ----

// Streak count (count), slab half-width in x and z (R), layer heights (R) and their jitter (R)
export const WIND_STREAKS = 300;
export const WIND_HALF_WIDTH = 1.3;
export const WIND_LAYERS: readonly number[] = [-0.3, 0, 0.3];
export const WIND_LAYER_JITTER = 0.06;
// Field u = U0 + U_AMP · sin(U_KZ · z + U_OMEGA · t) + U_SHEAR · y (R/s, 1/R, rad/s)
export const WIND_U0 = 0.55;
export const WIND_U_AMP = 0.3;
export const WIND_U_KZ = 1.7;
export const WIND_U_OMEGA = 0.15;
export const WIND_U_SHEAR = 0.35;
// Field w = W_AMP · cos(W_KX · x + W_OMEGA · t) (R/s, 1/R, rad/s)
export const WIND_W_AMP = 0.22;
export const WIND_W_KX = 1.4;
export const WIND_W_OMEGA = 0.25;
// Advection speed relative to the field (multiplier) and streak length relative to velocity (s)
export const WIND_ADVECT = 0.6;
export const WIND_STREAK = 0.16;
// Streak alpha = base + range · (y + offset) / span, so higher layers read stronger
export const WIND_ALPHA_BASE = 0.35;
export const WIND_ALPHA_RANGE = 0.25;
export const WIND_ALPHA_OFFSET = 0.36;
export const WIND_ALPHA_SPAN = 0.72;
// Base outline of the slab: height (R) and alpha (fraction)
export const WIND_BASE_Y = 0.45;
export const WIND_BASE_ALPHA = 0.25;

// ---- Flybys (pha) ----

// Small sphere: every Nth point (count), scale (R), alpha (fraction)
export const FLYBY_SPHERE_EVERY = 2;
export const FLYBY_SPHERE_SCALE = 0.32;
export const FLYBY_SPHERE_ALPHA = 0.85;
// Track count (count); impact parameter = base + step · index (R)
export const FLYBY_TRACKS = 5;
export const FLYBY_IMPACT_BASE = 0.42;
export const FLYBY_IMPACT_STEP = 0.22;
// Tracks bend toward Earth by 1 − bend / (1 + s²) (fraction)
export const FLYBY_BEND = 0.3;
// Track parameter range ±s (R), sampling step (R), and dot speed range (R/s)
export const FLYBY_RANGE = 2.4;
export const FLYBY_SAMPLE_STEP = 0.12;
export const FLYBY_SPEED_MIN = 0.35;
export const FLYBY_SPEED_MAX = 0.6;
// Dotted track dash pattern (px), track alpha (fraction), moving dot radius (px)
export const FLYBY_DASH: readonly number[] = [2, 4];
export const FLYBY_TRACK_ALPHA = 0.35;
export const FLYBY_DOT_RADIUS = 2.6;

// ---- Satellites (skylark) ----

// Sphere alpha under the orbits (fraction)
export const SATELLITES_SPHERE_ALPHA = 0.8;
// Orbit count (count); radius = base + step · index (R); speed = base − step · index (rad/s); phase = step · index (rad)
export const SATELLITE_ORBITS = 3;
export const SATELLITE_RADIUS_BASE = 1.3;
export const SATELLITE_RADIUS_STEP = 0.16;
export const SATELLITE_SPEED_BASE = 0.9;
export const SATELLITE_SPEED_STEP = 0.2;
export const SATELLITE_PHASE_STEP = 2;
// Orbit plane normal: (cos(k · i), base + step · i, sin(k · i)) before normalising
export const SATELLITE_AXIS_ANGLE = 2.1;
export const SATELLITE_AXIS_TILT_BASE = 0.15;
export const SATELLITE_AXIS_TILT_STEP = 0.35;
// Segments per orbit ring (count), ring alpha (fraction), satellite square size (px)
export const SATELLITE_SEGMENTS = 72;
export const SATELLITE_ORBIT_ALPHA = 0.3;
export const SATELLITE_SIZE = 5;
