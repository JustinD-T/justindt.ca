// Creates the Sky state object. No DOM access, so tests can build one directly.
import { BODIES, type BodyDef } from "../config/bodies.ts";
import { INITIAL_TILT } from "../config/interaction.ts";
import { TIME_SCALE_IDLE, TIME_SCALE_IDLE_REDUCED } from "../config/physics.ts";
import { initialCamera } from "./camera.ts";
import { createBodies } from "./sim.ts";
import type { InkColors, Sky } from "./types.ts";

export interface SkyOptions {
	defs?: readonly BodyDef[];
	// Play the entry glide (false under reduced motion, or when a page loads inside a section)
	entry?: boolean;
	reduceMotion?: boolean;
	coarse?: boolean;
	width?: number;
	height?: number;
	baseS?: number;
}

// Placeholder colours until theme.ts reads the real ones from CSS
const NO_COLORS: InkColors = {
	ink: "",
	grid: "",
	panel: "",
	about: "",
	wmg: "",
	submm: "",
	delft: "",
	pha: "",
	cv: "",
	log: "",
};

export function createSky(opts: SkyOptions = {}): Sky {
	const reduceMotion = opts.reduceMotion ?? false;
	const entry = opts.entry ?? !reduceMotion;
	return {
		view: {
			w: opts.width ?? 0,
			h: opts.height ?? 0,
			dpr: 1,
			baseS: opts.baseS ?? 1,
			landOx: 0,
			landOy: 0,
			objTop: 0,
			objBottom: opts.height ?? 0,
			grid: null,
			knock: [],
		},
		cam: initialCamera(),
		bodies: createBodies(opts.defs ?? BODIES, entry),
		comets: [],
		cursor: { sx: 0, sy: 0, wx: 0, wy: 0, active: false, touch: false },
		paint: {
			col: { ...NO_COLORS },
			light: false,
			highlightMix: 0,
			inkStop: 0,
			rimMix: 0,
			lightObjectInkMix: 0,
			shadeLight: "",
			shadeDark: "",
			fontDisplay: "",
			fontText: "",
			hazeSprite: null,
		},
		t: 0,
		// starts at the idle rate, so reduced motion never begins with a burst of full speed
		timeScale: reduceMotion ? TIME_SCALE_IDLE_REDUCED : TIME_SCALE_IDLE,
		hovered: null,
		mode: "land",
		sel: null,
		animation: "sphere",
		zoomT: 0,
		hasMoved: false,
		thrown: false,
		returned: false,
		rotX: INITIAL_TILT,
		rotY: 0,
		dragging: false,
		down: null,
		reduceMotion,
		coarse: opts.coarse ?? false,
		touchMode: "pull",
	};
}
