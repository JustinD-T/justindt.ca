// Contrail winds: streaks advected through a slab on three layers by a slowly shifting wind field.
import {
	WIND_ADVECT,
	WIND_ALPHA_BASE,
	WIND_ALPHA_OFFSET,
	WIND_ALPHA_RANGE,
	WIND_ALPHA_SPAN,
	WIND_BASE_ALPHA,
	WIND_BASE_Y,
	WIND_HALF_WIDTH,
	WIND_LAYER_JITTER,
	WIND_LAYERS,
	WIND_STREAK,
	WIND_STREAKS,
	WIND_U0,
	WIND_U_AMP,
	WIND_U_KZ,
	WIND_U_OMEGA,
	WIND_U_SHEAR,
	WIND_W_AMP,
	WIND_W_KX,
	WIND_W_OMEGA,
} from "../../config/objects.ts";
import type { Vec3 } from "../types.ts";
import { line3, rand, type ObjectFrame } from "./draw3d.ts";

// Streak positions: random x and z in the slab, y on one of the layers with a little jitter
export function createWind(): Vec3[] {
	const h = WIND_HALF_WIDTH;
	return Array.from({ length: WIND_STREAKS }, (): Vec3 => [
		rand(-h, h),
		WIND_LAYERS[Math.floor(Math.random() * WIND_LAYERS.length)]! +
			rand(-WIND_LAYER_JITTER, WIND_LAYER_JITTER),
		rand(-h, h),
	]);
}

export function drawWind(f: ObjectFrame, wind: Vec3[]): void {
	const { A, t, dt } = f;
	const h = WIND_HALF_WIDTH;
	const field = (x: number, y: number, z: number): Vec3 => [
		WIND_U0 + WIND_U_AMP * Math.sin(WIND_U_KZ * z + t * WIND_U_OMEGA) + WIND_U_SHEAR * y,
		0,
		WIND_W_AMP * Math.cos(WIND_W_KX * x + t * WIND_W_OMEGA),
	];
	const by = WIND_BASE_Y;
	line3(
		f,
		[
			[-h, by, -h],
			[h, by, -h],
			[h, by, h],
			[-h, by, h],
			[-h, by, -h],
		],
		A * WIND_BASE_ALPHA,
	);
	for (const p of wind) {
		const v = field(p[0], p[1], p[2]);
		p[0] += v[0] * dt * WIND_ADVECT;
		p[2] += v[2] * dt * WIND_ADVECT;
		// wrap at the slab edges (u is always positive, so x only wraps one way)
		if (p[0] > h) p[0] = -h;
		if (p[2] > h) p[2] = -h;
		else if (p[2] < -h) p[2] = h;
		const tail: Vec3 = [p[0] - v[0] * WIND_STREAK, p[1], p[2] - v[2] * WIND_STREAK];
		line3(
			f,
			[tail, p],
			A * (WIND_ALPHA_BASE + (WIND_ALPHA_RANGE * (p[1] + WIND_ALPHA_OFFSET)) / WIND_ALPHA_SPAN),
		);
	}
}
