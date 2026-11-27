// Shared state for the canvas app. One Sky object holds everything a frame reads or writes,
// so the physics and projection functions can be unit-tested without a DOM.
import type { AnimationKind, BodyDef, InkRole } from "../config/bodies.ts";

export type Vec2 = [number, number];
export type Vec3 = [number, number, number];

export interface Body {
	readonly def: BodyDef;
	// size and minPx after BODY_SCALE (world units, px)
	readonly size: number;
	readonly minPx: number;
	// Position and velocity on the plane (world units, world units/s)
	x: number;
	y: number;
	vx: number;
	vy: number;
	// Current angle of the moving orbit target (rad) and its angular speed (rad/s)
	phase: number;
	omega: number;
	// Time before the body starts its entry glide (s)
	delay: number;
}

export interface Comet {
	x: number;
	y: number;
	vx: number;
	vy: number;
	// Seconds since the throw
	age: number;
	// Remaining life, 1 → 0
	life: number;
	// Seconds spent resting against stuckTo
	stuck: number;
	stuckTo: Body | null;
	burning: boolean;
	// Remaining burn-up time (s)
	burn: number;
	// Recent head positions on screen (px)
	trail: Vec2[];
}

export interface Camera {
	// Screen position of the focus point (px)
	ox: number;
	oy: number;
	// World point in focus, including its depth
	fx: number;
	fy: number;
	fz: number;
	zoom: number;
}

export interface Grid {
	// Columns, cell size (px), y of the first row (px), and row count
	n: number;
	c: number;
	y0: number;
	rows: number;
	// y of the first grid line on screen: partial rows split evenly top and bottom (px)
	off: number;
}

export interface Knockout {
	left: number;
	top: number;
	width: number;
	height: number;
	// Footer knockouts are skipped on phones while a section is open (the footer is hidden then)
	footer: boolean;
}

export interface View {
	// Viewport size (px) and canvas pixel ratio
	w: number;
	h: number;
	dpr: number;
	// World-to-screen scale at zoom 1 (px per world unit)
	baseS: number;
	// Landing camera centre (px)
	landOx: number;
	landOy: number;
	// Vertical band the section object must stay within: below the slip, above the footer or bottom sheet (px)
	objTop: number;
	objBottom: number;
	grid: Grid | null;
	knock: Knockout[];
}

export interface Cursor {
	// Screen position (px) and its world position
	sx: number;
	sy: number;
	wx: number;
	wy: number;
	// True while the cursor acts as a mass on the landing view
	active: boolean;
	// True for touch and pen, which pull harder than a mouse
	touch: boolean;
}

export interface PointerDown {
	// Where the pointer went down and where it was last seen (px)
	x: number;
	y: number;
	lx: number;
	ly: number;
	// Body under the pointer when it went down (landing view only)
	body: Body | null;
	aiming: boolean;
	mouse: boolean;
}

export type Mode = "land" | "zoom";
export type TouchMode = "pull" | "throw";

// Colours read from CSS custom properties, each an "r, g, b" triplet string
export type InkColors = Record<InkRole | "ink" | "grid" | "panel", string>;
// Every colour role the canvas reads: the base roles plus each body's ink
export type ColorRole = keyof InkColors;

export interface Paint {
	col: InkColors;
	light: boolean;
	// Body shading mixes (spec 7, design/tokens.json bodyShading)
	highlightMix: number;
	inkStop: number;
	rimMix: number;
	// Light-mode mix of section-object inks toward ink (design/tokens.json lightObjectInkMix)
	lightObjectInkMix: number;
	// Shading endpoints (r, g, b) the highlight and rim mix toward
	shadeLight: string;
	shadeDark: string;
	// Font stacks for canvas text (display: designations; text: names)
	fontDisplay: string;
	fontText: string;
	// Pre-rendered radial sprite for the haze animation
	hazeSprite: HTMLCanvasElement | null;
}

export interface Sky {
	view: View;
	cam: Camera;
	bodies: Body[];
	comets: Comet[];
	cursor: Cursor;
	paint: Paint;
	// Seconds since boot (real time, not scaled)
	t: number;
	timeScale: number;
	hovered: Body | null;
	mode: Mode;
	// Body whose section is open (or was last open, while zooming out)
	sel: Body | null;
	animation: AnimationKind;
	// Zoom progress: 0 on the landing view, 1 with a section fully open
	zoomT: number;
	hasMoved: boolean;
	// A comet has been thrown this visit (the comet hint never shows after that)
	thrown: boolean;
	// The visitor has come back to the landing view from a section at least once
	returned: boolean;
	// Section object rotation (rad)
	rotX: number;
	rotY: number;
	dragging: boolean;
	down: PointerDown | null;
	reduceMotion: boolean;
	// True on phones with a coarse pointer (the Gravity/Comet switch is shown)
	coarse: boolean;
	touchMode: TouchMode;
}
