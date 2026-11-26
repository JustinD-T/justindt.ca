// Planetary defence: a small Earth with near-straight flyby tracks, each bent slightly toward it.
import {
	FLYBY_BEND,
	FLYBY_DASH,
	FLYBY_DOT_RADIUS,
	FLYBY_IMPACT_BASE,
	FLYBY_IMPACT_STEP,
	FLYBY_RANGE,
	FLYBY_SAMPLE_STEP,
	FLYBY_SPEED_MAX,
	FLYBY_SPEED_MIN,
	FLYBY_SPHERE_ALPHA,
	FLYBY_SPHERE_SCALE,
	FLYBY_TRACK_ALPHA,
	FLYBY_TRACKS,
} from "../../config/objects.ts";
import type { Vec3 } from "../types.ts";
import { cross, dots, line3, norm, rand, randUnit, type ObjectFrame } from "./draw3d.ts";

export interface Flyby {
	// Track direction and the unit normal toward its closest point
	d: Vec3;
	n: Vec3;
	// Impact parameter (R), dot speed (R/s), dot position along the track (R)
	b: number;
	sp: number;
	s: number;
}

export function createFlybys(): Flyby[] {
	return Array.from({ length: FLYBY_TRACKS }, (_, i) => {
		const d = randUnit();
		const n = norm(cross(d, randUnit()));
		return {
			d,
			n,
			b: FLYBY_IMPACT_BASE + i * FLYBY_IMPACT_STEP,
			sp: rand(FLYBY_SPEED_MIN, FLYBY_SPEED_MAX),
			s: rand(-FLYBY_RANGE, FLYBY_RANGE),
		};
	});
}

export function drawFlybys(f: ObjectFrame, smallSphere: readonly Vec3[], flybys: readonly Flyby[]): void {
	const { ctx, rot, C, R, tint, A, dt } = f;
	dots(f, smallSphere, A * FLYBY_SPHERE_ALPHA, FLYBY_SPHERE_SCALE, 1);
	for (const fb of flybys) {
		const at = (s: number): Vec3 => {
			const bend = fb.b * (1 - FLYBY_BEND / (1 + s * s));
			return [fb.n[0] * bend + fb.d[0] * s, fb.n[1] * bend + fb.d[1] * s, fb.n[2] * bend + fb.d[2] * s];
		};
		const pts: Vec3[] = [];
		// accumulate s exactly as the prototype does, so the sample points match
		for (let s = -FLYBY_RANGE; s <= FLYBY_RANGE; s += FLYBY_SAMPLE_STEP) pts.push(at(s));
		ctx.setLineDash(FLYBY_DASH as number[]);
		line3(f, pts, A * FLYBY_TRACK_ALPHA);
		ctx.setLineDash([]);
		fb.s += fb.sp * dt;
		if (fb.s > FLYBY_RANGE) fb.s = -FLYBY_RANGE;
		const p = rot(at(fb.s));
		ctx.fillStyle = `rgba(${tint},${A})`;
		ctx.beginPath();
		ctx.arc(C[0] + p[0] * R, C[1] + p[1] * R, FLYBY_DOT_RADIUS, 0, 2 * Math.PI);
		ctx.fill();
	}
}
