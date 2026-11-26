// Quantum subradiance: a breathing cloud of soft blobs around a sparse sphere.
import {
	HAZE_ALPHA_AMPLITUDE,
	HAZE_ALPHA_BASE,
	HAZE_ALPHA_FREQUENCY,
	HAZE_BLOBS,
	HAZE_DEPTH_SCALE,
	HAZE_LIGHT_ALPHA,
	HAZE_SIGMA,
	HAZE_SIZE_MAX,
	HAZE_SIZE_MIN,
	HAZE_SPHERE_ALPHA,
	HAZE_SPHERE_DOT,
	HAZE_SPHERE_SCALE,
	HAZE_SPRITE_SIZE,
} from "../../config/objects.ts";
import type { Vec3 } from "../types.ts";
import { dots, gauss, rand, type ObjectFrame } from "./draw3d.ts";

export interface Blob {
	p: Vec3;
	// Radius (R) and breathing phase (rad)
	s: number;
	ph: number;
}

export function createHaze(): Blob[] {
	const sg = HAZE_SIGMA;
	return Array.from({ length: HAZE_BLOBS }, () => ({
		p: [gauss() * sg, gauss() * sg, gauss() * sg] as Vec3,
		s: rand(HAZE_SIZE_MIN, HAZE_SIZE_MAX),
		ph: rand(0, 2 * Math.PI),
	}));
}

// Soft round blob, opaque ink at the centre fading to transparent, drawn once and reused
export function makeHazeSprite(rgb: string): HTMLCanvasElement {
	const n = HAZE_SPRITE_SIZE;
	const c = document.createElement("canvas");
	c.width = c.height = n;
	const g = c.getContext("2d")!;
	const gr = g.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
	gr.addColorStop(0, `rgba(${rgb},1)`);
	gr.addColorStop(1, `rgba(${rgb},0)`);
	g.fillStyle = gr;
	g.fillRect(0, 0, n, n);
	return c;
}

export function drawHaze(
	f: ObjectFrame,
	blobs: readonly Blob[],
	sparseSphere: readonly Vec3[],
	sprite: HTMLCanvasElement,
): void {
	const { ctx, rot, C, R, A, t } = f;
	const base = f.light ? f.zoomT * HAZE_LIGHT_ALPHA : A;
	for (const h of blobs) {
		const p = rot(h.p);
		const sz = h.s * R * (1 + HAZE_DEPTH_SCALE * p[2]);
		ctx.globalAlpha =
			base * (HAZE_ALPHA_BASE + HAZE_ALPHA_AMPLITUDE * Math.sin(t * HAZE_ALPHA_FREQUENCY + h.ph));
		ctx.drawImage(sprite, C[0] + p[0] * R - sz, C[1] + p[1] * R - sz, sz * 2, sz * 2);
	}
	ctx.globalAlpha = 1;
	dots(f, sparseSphere, A * HAZE_SPHERE_ALPHA, HAZE_SPHERE_SCALE, HAZE_SPHERE_DOT);
}
