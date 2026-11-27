// Body creation, the per-frame time step, springs, forces and hard separation (02-SPEC.md section 4).
// The order of operations matches the prototype exactly; changing it changes the motion.
import { BODY_SCALE, type BodyDef } from "../config/bodies.ts";
import {
	COMET_PULL_ON_BODIES,
	COMET_PULL_SOFTENING,
	COS_T,
	CURSOR_PULL_MOUSE,
	CURSOR_PULL_SOFTENING,
	CURSOR_PULL_TOUCH,
	ENTRY_DAMPING_TIME,
	ENTRY_DELAY_BASE,
	ENTRY_DELAY_STEP,
	ENTRY_DISTANCE,
	ENTRY_SPRING_C,
	ENTRY_TANGENT_OFFSET,
	MAX_FRAME_DT,
	OMEGA_BASE,
	OMEGA_EXPONENT,
	OMEGA_REF_RADIUS,
	REPULSION_RANGE_PAD,
	REPULSION_STRENGTH,
	SEPARATION_GAP_PX,
	SEPARATION_ITERATIONS,
	SPRING_C,
	SPRING_K,
	SUBSTEPS,
	TIME_SCALE_HOVER,
	TIME_SCALE_IDLE,
	TIME_SCALE_IDLE_REDUCED,
	TIME_SCALE_RATE,
	TIME_SCALE_SECTION,
} from "../config/physics.ts";
import { collideComets, stepComets } from "./comets.ts";
import { ease } from "./math.ts";
import { unproject, worldR } from "./projection.ts";
import type { Body, Sky } from "./types.ts";

// How far the entry damping falls (4.6 → 3.0). Rounded because 4.6 − 3.0 is 1.5999999999999996 in floating
// point, and the prototype uses the literal 1.6; the rounding keeps both builds bit-identical.
const ENTRY_DAMPING_DROP = Math.round((ENTRY_SPRING_C - SPRING_C) * 1e9) / 1e9;

// Play the entry glide again from now: every orbiting body back beyond the edge with its entry delay, counted
// from the current time (sky.t keeps running, so time-based hints are unaffected). Used when a visitor
// re-enters the landing page from the browser's back-forward cache (owner request, 2026-11-26).
export function restartEntry(sky: Sky): void {
	const fresh = createBodies(
		sky.bodies.map((b) => b.def),
		true,
	);
	for (const b of fresh) if (b.def.orbitRadius) b.delay += sky.t;
	sky.bodies = fresh;
	sky.comets.length = 0;
	sky.hovered = null;
	sky.down = null;
	sky.dragging = false;
}

// Build the bodies. With entry = true each orbiting body starts beyond the screen edge, offset along
// its tangent so it glides in at an angle; with entry = false they start on their orbits, no delay.
export function createBodies(defs: readonly BodyDef[], entry: boolean): Body[] {
	return defs.map((def, i) => {
		const R = def.orbitRadius;
		const body: Body = {
			def,
			size: def.size * BODY_SCALE,
			minPx: def.minPx * BODY_SCALE,
			x: 0,
			y: 0,
			vx: 0,
			vy: 0,
			phase: def.phase,
			omega: 0,
			delay: 0,
		};
		if (!R) return body;
		// near-equal angular speeds: conjunctions are rare and slow, so bodies stay spread
		body.omega = OMEGA_BASE * Math.pow(OMEGA_REF_RADIUS / R, OMEGA_EXPONENT);
		body.delay = entry ? ENTRY_DELAY_BASE + i * ENTRY_DELAY_STEP : 0;
		const ox = Math.cos(body.phase);
		const oy = Math.sin(body.phase);
		const tx = -oy;
		const ty = ox;
		const d = entry ? ENTRY_DISTANCE : 0;
		body.x = R * ox + d * ox - d * ENTRY_TANGENT_OFFSET * tx;
		body.y = R * oy + d * oy - d * ENTRY_TANGENT_OFFSET * ty;
		body.vx = body.omega * R * tx;
		body.vy = body.omega * R * ty;
		return body;
	});
}

// Advance one frame of raw wall-clock time (s): ease the time scale, integrate substeps, track the cursor
export function advance(sky: Sky, rawDt: number): number {
	const raw = Math.min(rawDt, MAX_FRAME_DT);
	const target =
		sky.mode === "zoom"
			? TIME_SCALE_SECTION
			: sky.hovered
				? TIME_SCALE_HOVER
				: sky.reduceMotion
					? TIME_SCALE_IDLE_REDUCED
					: TIME_SCALE_IDLE;
	sky.timeScale = ease(sky.timeScale, target, raw, TIME_SCALE_RATE);
	sky.t += raw;
	const dt = (raw * sky.timeScale) / SUBSTEPS;
	for (let i = 0; i < SUBSTEPS; i++) step(sky, dt);
	if (sky.cursor.active) {
		const w = unproject(sky, sky.cursor.sx, sky.cursor.sy);
		sky.cursor.wx = w[0];
		sky.cursor.wy = w[1];
	}
	return raw;
}

// One semi-implicit Euler substep
export function step(sky: Sky, dt: number): void {
	const { t } = sky;
	const baseS = sky.view.baseS;
	const movers = sky.bodies.filter((b) => b.def.orbitRadius);
	for (const b of movers) {
		b.phase += b.omega * dt;
		if (t < b.delay) continue;
		const R = b.def.orbitRadius;
		const c = Math.cos(b.phase);
		const s = Math.sin(b.phase);
		const tvx = -R * b.omega * s;
		const tvy = R * b.omega * c;
		const since = t - b.delay;
		// heavy damping during the entry glide, easing to the critically damped value
		const C =
			since < ENTRY_DAMPING_TIME
				? ENTRY_SPRING_C - ENTRY_DAMPING_DROP * (since / ENTRY_DAMPING_TIME)
				: SPRING_C;
		let ax = SPRING_K * (R * c - b.x) + C * (tvx - b.vx);
		let ay = SPRING_K * (R * s - b.y) + C * (tvy - b.vy);
		const cur = sky.cursor;
		if (cur.active && sky.mode === "land") {
			const dx = cur.wx - b.x;
			const dy = cur.wy - b.y;
			const F = cur.touch ? CURSOR_PULL_TOUCH : CURSOR_PULL_MOUSE;
			const f = F / Math.pow(dx * dx + dy * dy + CURSOR_PULL_SOFTENING, 1.5);
			ax += dx * f;
			ay += dy * f;
		}
		for (const k of sky.comets) {
			if (k.burning) continue;
			const dx = k.x - b.x;
			const dy = k.y - b.y;
			const f = COMET_PULL_ON_BODIES / Math.pow(dx * dx + dy * dy + COMET_PULL_SOFTENING, 1.5);
			ax += dx * f;
			ay += dy * f;
		}
		// short-range repulsion, measured as seen on screen; only acts when a disturbance pushes bodies together
		for (const o of sky.bodies) {
			if (o === b) continue;
			const dx = b.x - o.x;
			const dy = b.y - o.y;
			const r = Math.hypot(dx, dy * COS_T) || 1;
			const range = REPULSION_RANGE_PAD + worldR(b, baseS) + worldR(o, baseS);
			if (r > range) continue;
			const f = (REPULSION_STRENGTH * Math.pow(1 - r / range, 2)) / r;
			ax += dx * f;
			ay += dy * f;
		}
		b.vx += ax * dt;
		b.vy += ay * dt;
	}
	stepComets(sky, dt);
	for (const b of movers) {
		if (t < b.delay) continue;
		b.x += b.vx * dt;
		b.y += b.vy * dt;
	}
	separate(sky);
}

// Hard spacing: push overlapping pairs apart (screen metric) and cancel their closing speed.
// The central body never moves. Then comets glance off or burn up against the bodies.
export function separate(sky: Sky): void {
	const baseS = sky.view.baseS;
	const list = sky.bodies.filter((b) => !b.def.orbitRadius || sky.t >= b.delay);
	const gap = SEPARATION_GAP_PX / baseS;
	for (let it = 0; it < SEPARATION_ITERATIONS; it++) {
		for (let i = 0; i < list.length; i++) {
			const a = list[i]!;
			for (let j = i + 1; j < list.length; j++) {
				const b = list[j]!;
				let dx = b.x - a.x;
				let dy = (b.y - a.y) * COS_T;
				let d = Math.hypot(dx, dy);
				const min = worldR(a, baseS) + worldR(b, baseS) + gap;
				if (d >= min) continue;
				if (d < 1e-6) {
					dx = 1;
					dy = 0;
					d = 1;
				}
				const nx = dx / d;
				const ny = dy / d;
				const over = min - d;
				// the central body is always first in the list and never moves
				const wa = a.def.orbitRadius ? 0.5 : 0;
				const wb = a.def.orbitRadius ? 0.5 : 1;
				a.x -= nx * over * wa;
				a.y -= (ny * over * wa) / COS_T;
				b.x += nx * over * wb;
				b.y += (ny * over * wb) / COS_T;
				const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * COS_T * ny;
				if (rv < 0) {
					a.vx += nx * rv * wa;
					a.vy += (ny * rv * wa) / COS_T;
					b.vx -= nx * rv * wb;
					b.vy -= (ny * rv * wb) / COS_T;
				}
			}
		}
	}
	collideComets(sky, list, gap);
}
