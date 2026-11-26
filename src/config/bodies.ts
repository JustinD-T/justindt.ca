// The orbiting bodies (02-SPEC.md section 3). Names and designations come from content/, never from here.
// To add a research project: add a content file in content/research/ and one entry below with a new id and ink.
// Keep the central body first: entry delays use each body's index in this list.

// What a body opens: the About page, a research project, the CV, or a logbook entry
export type BodyType = "about" | "research" | "cv" | "log";
// Colour role from design/tokens.json used for the body, its ring, its dropdown swatch, and its section animation
export type InkRole = "about" | "wmg" | "submm" | "delft" | "pha" | "cv" | "log";
// The animated object shown on the left when the body's section is open (src/sky/objects/)
export type AnimationKind = "sphere" | "meteors" | "haze" | "wind" | "flybys" | "satellites";

export interface BodyDef {
	// Unique id; research and log bodies are matched to content by this id
	readonly id: string;
	readonly type: BodyType;
	readonly ink: InkRole;
	// Radius of the home orbit; 0 means the fixed central body (world units)
	readonly orbitRadius: number;
	// Starting angle on the orbit; bodies sharing an orbit sit π apart (rad)
	readonly phase: number;
	// Gravitational mass for the depth field and comet gravity (body-mass units)
	readonly mass: number;
	// Base size before BODY_SCALE (world units)
	readonly size: number;
	// Smallest on-screen radius before BODY_SCALE (px)
	readonly minPx: number;
	readonly animation: AnimationKind;
}

// Multiplier applied to every body's size and minPx (unitless)
export const BODY_SCALE = 1.25;

const PI = Math.PI;

// One row per body; kept on single lines so the table is easy to scan and edit
// prettier-ignore
export const BODIES: readonly BodyDef[] = [
	{ id: "about", type: "about", ink: "about", orbitRadius: 0, phase: 0, mass: 6, size: 24, minPx: 11, animation: "sphere" },
	{ id: "wmg", type: "research", ink: "wmg", orbitRadius: 125, phase: 0.3, mass: 1, size: 9, minPx: 5.5, animation: "meteors" },
	{ id: "submm", type: "research", ink: "submm", orbitRadius: 175, phase: 2.4, mass: 1, size: 9, minPx: 5.5, animation: "haze" },
	{ id: "delft", type: "research", ink: "delft", orbitRadius: 225, phase: 4.4, mass: 1, size: 9, minPx: 5.5, animation: "wind" },
	{ id: "pha", type: "research", ink: "pha", orbitRadius: 275, phase: 1.3, mass: 1, size: 9, minPx: 5.5, animation: "flybys" },
	{ id: "cv", type: "cv", ink: "cv", orbitRadius: 320, phase: 3.5, mass: 0.8, size: 8, minPx: 5, animation: "sphere" },
	{ id: "skylark", type: "log", ink: "log", orbitRadius: 360, phase: 0.9, mass: 0.4, size: 5, minPx: 3.4, animation: "satellites" },
	{ id: "quantum", type: "log", ink: "log", orbitRadius: 360, phase: 0.9 + PI, mass: 0.4, size: 5, minPx: 3.4, animation: "sphere" },
	{ id: "cfs", type: "log", ink: "log", orbitRadius: 400, phase: 2.2, mass: 0.4, size: 5, minPx: 3.4, animation: "sphere" },
	{ id: "vsa", type: "log", ink: "log", orbitRadius: 400, phase: 2.2 + PI, mass: 0.4, size: 5, minPx: 3.4, animation: "sphere" },
];
