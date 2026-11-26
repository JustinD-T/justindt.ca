// Shared 3-D helpers for the section objects: random vectors, rotation, and the point-and-line drawing style.
// Every object is drawn in units of its radius R around the screen centre C.
// Random helpers call Math.random in a fixed order; keep it, so seeded test runs match the prototype.
import {
	DOT_ALPHA_BASE,
	DOT_ALPHA_RANGE,
	DOT_SIZE_BASE,
	DOT_SIZE_RANGE,
	SPHERE_GOLDEN_ANGLE,
	SPHERE_POINTS,
} from "../../config/objects.ts";
import type { Vec2, Vec3 } from "../types.ts";

export type Rotate = (v: Vec3) => Vec3;

// Everything an object needs to draw one frame
export interface ObjectFrame {
	ctx: CanvasRenderingContext2D;
	rot: Rotate;
	// Screen centre (px) and radius (px)
	C: Vec2;
	R: number;
	// Ink triplet (already mixed for light mode) and overall alpha
	tint: string;
	A: number;
	light: boolean;
	zoomT: number;
	// Seconds since boot, and this frame's step (s)
	t: number;
	dt: number;
}

export const rand = (a: number, b: number): number => a + Math.random() * (b - a);

export function gauss(): number {
	return Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(2 * Math.PI * Math.random());
}

export function norm(v: Vec3): Vec3 {
	const l = Math.hypot(v[0], v[1], v[2]) || 1;
	return [v[0] / l, v[1] / l, v[2] / l];
}

export function cross(a: Vec3, b: Vec3): Vec3 {
	return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
}

export function randUnit(): Vec3 {
	return norm([gauss(), gauss(), gauss()]);
}

// Rotation about the vertical axis by rotY, then about the horizontal axis by rotX
export function makeRotation(rotX: number, rotY: number): Rotate {
	const cy = Math.cos(rotY);
	const sy = Math.sin(rotY);
	const cx = Math.cos(rotX);
	const sx = Math.sin(rotX);
	return (v) => {
		const x = v[0] * cy + v[2] * sy;
		const z1 = -v[0] * sy + v[2] * cy;
		return [x, v[1] * cx - z1 * sx, v[1] * sx + z1 * cx];
	};
}

// Fibonacci sphere of evenly spread unit vectors
export function fibonacciSphere(): Vec3[] {
	const out: Vec3[] = [];
	const n = SPHERE_POINTS;
	for (let i = 0; i < n; i++) {
		const y = 1 - (i / (n - 1)) * 2;
		const r = Math.sqrt(1 - y * y);
		const a = i * SPHERE_GOLDEN_ANGLE;
		out.push([Math.cos(a) * r, y, Math.sin(a) * r]);
	}
	return out;
}

// Square dots, sized and faded by depth
export function dots(
	f: ObjectFrame,
	points: readonly Vec3[],
	alpha: number,
	scale: number,
	size: number,
): void {
	const { ctx, rot, C, R, tint } = f;
	for (const v of points) {
		const p = rot([v[0] * scale, v[1] * scale, v[2] * scale]);
		const depth = (p[2] / scale + 1) / 2;
		ctx.fillStyle = `rgba(${tint},${alpha * (DOT_ALPHA_BASE + DOT_ALPHA_RANGE * depth)})`;
		const r = size * (DOT_SIZE_BASE + DOT_SIZE_RANGE * depth);
		ctx.fillRect(C[0] + p[0] * R - r / 2, C[1] + p[1] * R - r / 2, r, r);
	}
}

// A polyline through 3-D points
export function line3(f: ObjectFrame, pts: readonly Vec3[], alpha: number): void {
	const { ctx, rot, C, R, tint } = f;
	ctx.strokeStyle = `rgba(${tint},${alpha})`;
	ctx.beginPath();
	pts.forEach((v, i) => {
		const p = rot(v);
		if (i) ctx.lineTo(C[0] + p[0] * R, C[1] + p[1] * R);
		else ctx.moveTo(C[0] + p[0] * R, C[1] + p[1] * R);
	});
	ctx.stroke();
}
