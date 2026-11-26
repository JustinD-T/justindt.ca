// Skylark CubeSat: a sphere with three inclined circular orbits, each carrying a small square satellite.
import {
	SATELLITE_AXIS_ANGLE,
	SATELLITE_AXIS_TILT_BASE,
	SATELLITE_AXIS_TILT_STEP,
	SATELLITE_ORBIT_ALPHA,
	SATELLITE_ORBITS,
	SATELLITE_PHASE_STEP,
	SATELLITE_RADIUS_BASE,
	SATELLITE_RADIUS_STEP,
	SATELLITE_SEGMENTS,
	SATELLITE_SIZE,
	SATELLITE_SPEED_BASE,
	SATELLITE_SPEED_STEP,
	SATELLITES_SPHERE_ALPHA,
} from "../../config/objects.ts";
import type { Vec3 } from "../types.ts";
import { cross, dots, line3, norm, type ObjectFrame } from "./draw3d.ts";

export interface Satellite {
	// Orthonormal basis of the orbit plane
	e1: Vec3;
	e2: Vec3;
	// Orbit radius (R), angular speed (rad/s), current angle (rad)
	r: number;
	w: number;
	th: number;
}

// Helper "up" vector for building each orbit's basis; the tiny z keeps it off any orbit normal
const UP: Vec3 = [0, 1, 0.01];

export function createSatellites(): Satellite[] {
	return Array.from({ length: SATELLITE_ORBITS }, (_, i) => {
		const k = i * SATELLITE_AXIS_ANGLE;
		const a = norm([Math.cos(k), SATELLITE_AXIS_TILT_BASE + i * SATELLITE_AXIS_TILT_STEP, Math.sin(k)]);
		const e1 = norm(cross(a, UP));
		const e2 = cross(a, e1);
		return {
			e1,
			e2,
			r: SATELLITE_RADIUS_BASE + i * SATELLITE_RADIUS_STEP,
			w: SATELLITE_SPEED_BASE - i * SATELLITE_SPEED_STEP,
			th: i * SATELLITE_PHASE_STEP,
		};
	});
}

// Point on a satellite's orbit at angle a
function onOrbit(s: Satellite, a: number): Vec3 {
	const c = Math.cos(a);
	const n = Math.sin(a);
	return [
		s.r * (c * s.e1[0] + n * s.e2[0]),
		s.r * (c * s.e1[1] + n * s.e2[1]),
		s.r * (c * s.e1[2] + n * s.e2[2]),
	];
}

export function drawSatellites(f: ObjectFrame, sphere: readonly Vec3[], sats: readonly Satellite[]): void {
	const { ctx, rot, C, R, tint, A, dt } = f;
	dots(f, sphere, A * SATELLITES_SPHERE_ALPHA, 1, 1);
	const half = SATELLITE_SIZE / 2;
	for (const s of sats) {
		const pts: Vec3[] = [];
		for (let k = 0; k <= SATELLITE_SEGMENTS; k++)
			pts.push(onOrbit(s, (k / SATELLITE_SEGMENTS) * 2 * Math.PI));
		line3(f, pts, A * SATELLITE_ORBIT_ALPHA);
		s.th += s.w * dt;
		const p = rot(onOrbit(s, s.th));
		ctx.fillStyle = `rgba(${tint},${A})`;
		ctx.fillRect(C[0] + p[0] * R - half, C[1] + p[1] * R - half, SATELLITE_SIZE, SATELLITE_SIZE);
	}
}
