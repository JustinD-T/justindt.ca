// Faint meteors: a sphere with meteors streaking in from a shell, flashing as they reach the surface.
import {
	METEOR_ALPHA,
	METEOR_FLASH_ALPHA,
	METEOR_FLASH_RADIUS,
	METEOR_FLASH_TIME,
	METEOR_HIT_RADIUS,
	METEOR_REMOVE_RADIUS,
	METEOR_SPAWN_RADIUS,
	METEOR_SPAWN_RATE,
	METEOR_SPEED,
	METEOR_TAIL,
	METEOR_TANGENT,
	METEORS_SPHERE_ALPHA,
} from "../../config/objects.ts";
import type { Vec3 } from "../types.ts";
import { cross, dots, line3, norm, randUnit, type ObjectFrame } from "./draw3d.ts";

export interface Meteor {
	p: Vec3;
	v: Vec3;
	// Remaining flash time once it has hit (s); 0 while still falling
	burn: number;
}

export function drawMeteors(f: ObjectFrame, sphere: readonly Vec3[], meteors: Meteor[]): void {
	const { ctx, rot, C, R, tint, A, dt } = f;
	dots(f, sphere, A * METEORS_SPHERE_ALPHA, 1, 1);
	if (Math.random() < dt * METEOR_SPAWN_RATE) {
		const u = randUnit();
		const tan = norm(cross(u, randUnit()));
		const k = METEOR_TANGENT;
		const v = norm([-u[0] + tan[0] * k, -u[1] + tan[1] * k, -u[2] + tan[2] * k]);
		const s = METEOR_SPAWN_RADIUS;
		meteors.push({ p: [u[0] * s, u[1] * s, u[2] * s], v, burn: 0 });
	}
	for (let i = meteors.length - 1; i >= 0; i--) {
		const m = meteors[i]!;
		if (m.burn > 0) {
			m.burn -= dt;
			const p = rot(m.p);
			ctx.fillStyle = `rgba(${tint},${A * m.burn * METEOR_FLASH_ALPHA})`;
			ctx.beginPath();
			ctx.arc(C[0] + p[0] * R, C[1] + p[1] * R, METEOR_FLASH_RADIUS, 0, 2 * Math.PI);
			ctx.fill();
			if (m.burn <= 0) meteors.splice(i, 1);
			continue;
		}
		for (let k = 0; k < 3; k++) m.p[k]! += m.v[k]! * dt * METEOR_SPEED;
		const r = Math.hypot(m.p[0], m.p[1], m.p[2]);
		if (r < METEOR_HIT_RADIUS) {
			m.burn = METEOR_FLASH_TIME;
			continue;
		}
		if (r > METEOR_REMOVE_RADIUS) {
			meteors.splice(i, 1);
			continue;
		}
		const tail: Vec3 = [
			m.p[0] - m.v[0] * METEOR_TAIL,
			m.p[1] - m.v[1] * METEOR_TAIL,
			m.p[2] - m.v[2] * METEOR_TAIL,
		];
		line3(f, [tail, m.p], A * METEOR_ALPHA);
	}
}
