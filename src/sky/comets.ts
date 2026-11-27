// Comets: spawning, physics, lifetime, contact, burn-up, and drawing, plus the aim line (02-SPEC.md sections 5 and 6).
import {
	COMET_BOUNCE,
	COMET_BURN_TIME,
	COMET_CONTACT_PAD_PX,
	COMET_CURSOR_DELAY,
	COMET_FADE_RATE,
	COMET_GRAVITY,
	COMET_GRAVITY_SOFTENING,
	COMET_LIFETIME,
	COMET_REMOVE_DISTANCE,
	COMET_STUCK_DECAY,
	COMET_STUCK_DISTANCE_PX,
	COMET_STUCK_DRAIN,
	COMET_STUCK_TIME,
	COMET_THROW_SCALE,
	MAX_COMETS,
} from "../config/physics.ts";
import {
	AIM_ALPHA,
	AIM_ARROW_ALPHA,
	AIM_ARROW_HALF_WIDTH,
	AIM_ARROW_LENGTH,
	AIM_DASH,
	AIM_DOT_ALPHA,
	AIM_DOT_RADIUS,
	AIM_WIDTH,
	BURN_RING_ALPHA,
	BURN_RING_GROWTH,
	BURN_RING_START,
	BURN_RING_WIDTH,
	BURN_TRAIL_SHRINK,
	COMET_HEAD_RADIUS,
	COMET_TRAIL_ALPHA,
	COMET_TRAIL_LENGTH,
	COMET_TRAIL_WIDTH,
} from "../config/render.ts";
import { clamp } from "./math.ts";
import { project, unproject, worldR, zAt } from "./projection.ts";
import type { Body, Comet, Sky } from "./types.ts";

const TAU = 2 * Math.PI;

// Throw a comet from screen point (x0, y0) toward (x1, y1); the oldest is removed beyond MAX_COMETS
export function spawnComet(sky: Sky, x0: number, y0: number, x1: number, y1: number): void {
	// comets are off for visitors who prefer reduced motion (02-SPEC.md section 11)
	if (sky.reduceMotion) return;
	const a = unproject(sky, x0, y0);
	const b = unproject(sky, x1, y1);
	sky.thrown = true;
	if (sky.comets.length >= MAX_COMETS) sky.comets.shift();
	sky.comets.push({
		x: a[0],
		y: a[1],
		vx: (b[0] - a[0]) * COMET_THROW_SCALE,
		vy: (b[1] - a[1]) * COMET_THROW_SCALE,
		age: 0,
		life: 1,
		stuck: 0,
		stuckTo: null,
		burning: false,
		burn: 0,
		trail: [],
	});
}

function ignite(k: Comet): void {
	k.burning = true;
	k.burn = COMET_BURN_TIME;
}

// Gravity from every body, fixed lifetime, and the stuck-on-a-body burn-out (one substep)
export function stepComets(sky: Sky, dt: number): void {
	const baseS = sky.view.baseS;
	for (const k of sky.comets) {
		if (k.burning) {
			k.burn -= dt;
			continue;
		}
		let ax = 0;
		let ay = 0;
		let near: Body | null = null;
		let nd = Infinity;
		for (const b of sky.bodies) {
			const dx = b.x - k.x;
			const dy = b.y - k.y;
			const r2 = dx * dx + dy * dy;
			const f = (COMET_GRAVITY * b.def.mass) / Math.pow(r2 + COMET_GRAVITY_SOFTENING, 1.5);
			ax += dx * f;
			ay += dy * f;
			if (b.def.orbitRadius) {
				const d = Math.sqrt(r2) - worldR(b, baseS);
				if (d < nd) {
					nd = d;
					near = b;
				}
			}
		}
		k.vx += ax * dt;
		k.vy += ay * dt;
		k.x += k.vx * dt;
		k.y += k.vy * dt;
		k.age += dt;
		k.life -= dt / COMET_LIFETIME;
		// pressed against the same body for a while: it rattles at the spacing limit, so it burns out fast
		if (near && nd < COMET_STUCK_DISTANCE_PX / baseS) {
			if (near === k.stuckTo) k.stuck += dt;
			k.stuckTo = near;
		} else {
			k.stuck = Math.max(0, k.stuck - dt * COMET_STUCK_DECAY);
		}
		if (k.stuck > COMET_STUCK_TIME) k.life -= dt * COMET_STUCK_DRAIN;
		if (k.life <= 0) ignite(k);
	}
}

// Comets glance off orbiting bodies but burn up on contact with the central body
export function collideComets(sky: Sky, list: readonly Body[], gap: number): void {
	const baseS = sky.view.baseS;
	for (const k of sky.comets) {
		if (k.burning) continue;
		for (const b of list) {
			const dx = k.x - b.x;
			const dy = k.y - b.y;
			const d = Math.hypot(dx, dy) || 1;
			const min = worldR(b, baseS) + COMET_CONTACT_PAD_PX / baseS + gap * 0.5;
			if (d >= min) continue;
			if (!b.def.orbitRadius) {
				ignite(k);
				break;
			}
			const nx = dx / d;
			const ny = dy / d;
			k.x = b.x + nx * min;
			k.y = b.y + ny * min;
			const rv = k.vx * nx + k.vy * ny;
			if (rv < 0) {
				k.vx -= COMET_BOUNCE * rv * nx;
				k.vy -= COMET_BOUNCE * rv * ny;
			}
		}
	}
}

// Draw every comet, record its trail, and drop finished or distant ones
export function drawComets(ctx: CanvasRenderingContext2D, sky: Sky): void {
	const ink = sky.paint.col.ink;
	const comets = sky.comets;
	for (let i = comets.length - 1; i >= 0; i--) {
		const k = comets[i]!;
		if (Math.hypot(k.x, k.y) > COMET_REMOVE_DISTANCE || (k.burning && k.burn <= 0)) {
			comets.splice(i, 1);
			continue;
		}
		// ignore the cursor's dent for a moment after release, then ease it in, so the comet never jumps
		const cw = clamp((k.age - COMET_CURSOR_DELAY) / COMET_CURSOR_DELAY, 0, 1);
		const head = project(sky, k.x, k.y, zAt(sky, k.x, k.y, cw));
		let fade = Math.min(1, k.life * COMET_FADE_RATE);
		if (k.burning) {
			// burn-up: an expanding ink ring while the tail shrinks away
			const p = 1 - k.burn / COMET_BURN_TIME;
			fade = 1 - p;
			ctx.strokeStyle = `rgba(${ink},${fade * BURN_RING_ALPHA})`;
			ctx.lineWidth = BURN_RING_WIDTH;
			ctx.beginPath();
			ctx.arc(head[0], head[1], BURN_RING_START + p * BURN_RING_GROWTH, 0, TAU);
			ctx.stroke();
			if (k.trail.length > 1) k.trail.splice(0, BURN_TRAIL_SHRINK);
		} else {
			k.trail.push(head);
			if (k.trail.length > COMET_TRAIL_LENGTH) k.trail.shift();
		}
		ctx.lineWidth = COMET_TRAIL_WIDTH;
		const n = k.trail.length;
		for (let j = 1; j < n; j++) {
			const a = (j / n) * COMET_TRAIL_ALPHA * fade;
			const p0 = k.trail[j - 1]!;
			const p1 = k.trail[j]!;
			ctx.strokeStyle = `rgba(${ink},${a})`;
			ctx.beginPath();
			ctx.moveTo(p0[0], p0[1]);
			ctx.lineTo(p1[0], p1[1]);
			ctx.stroke();
		}
		if (k.burning) continue;
		ctx.fillStyle = `rgba(${ink},${fade})`;
		ctx.beginPath();
		ctx.arc(head[0], head[1], COMET_HEAD_RADIUS, 0, TAU);
		ctx.fill();
	}
}

// Dashed aim line from the drag start to the pointer, with a start dot and an arrowhead
export function drawAim(ctx: CanvasRenderingContext2D, sky: Sky): void {
	const down = sky.down;
	if (!down || !down.aiming) return;
	const ink = sky.paint.col.ink;
	const dx = down.lx - down.x;
	const dy = down.ly - down.y;
	ctx.lineWidth = AIM_WIDTH;
	ctx.strokeStyle = `rgba(${ink},${AIM_ALPHA})`;
	ctx.setLineDash(AIM_DASH as number[]);
	ctx.beginPath();
	ctx.moveTo(down.x, down.y);
	ctx.lineTo(down.lx, down.ly);
	ctx.stroke();
	ctx.setLineDash([]);
	ctx.fillStyle = `rgba(${ink},${AIM_DOT_ALPHA})`;
	ctx.beginPath();
	ctx.arc(down.x, down.y, AIM_DOT_RADIUS, 0, TAU);
	ctx.fill();
	const len = Math.hypot(dx, dy) || 1;
	const ux = dx / len;
	const uy = dy / len;
	const L = AIM_ARROW_LENGTH;
	const Wd = AIM_ARROW_HALF_WIDTH;
	ctx.strokeStyle = `rgba(${ink},${AIM_ARROW_ALPHA})`;
	ctx.beginPath();
	ctx.moveTo(down.lx - ux * L - uy * Wd, down.ly - uy * L + ux * Wd);
	ctx.lineTo(down.lx, down.ly);
	ctx.lineTo(down.lx - ux * L + uy * Wd, down.ly - uy * L - ux * Wd);
	ctx.stroke();
}
