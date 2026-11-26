// World ↔ screen projection and the depth field (02-SPEC.md section 1).
import {
	BODY_DEPTH_SOFTENING,
	COMET_DEPTH_MASS,
	COMET_DEPTH_SOFTENING,
	COS_T,
	CURSOR_DEPTH_MASS_MOUSE,
	CURSOR_DEPTH_MASS_TOUCH,
	CURSOR_DEPTH_SOFTENING,
	DEPTH_SCALE,
	SIN_T,
} from "../config/physics.ts";
import type { Body, Sky, Vec2 } from "./types.ts";

// Depth of the plane at (x, y): a softened gravity potential of every body, live comet and the cursor.
// cursorWeight scales the cursor's dent, so a fresh comet can ignore it for a while after release.
export function zAt(sky: Sky, x: number, y: number, cursorWeight = 1): number {
	let s = 0;
	for (const b of sky.bodies) {
		const dx = x - b.x;
		const dy = y - b.y;
		s += b.def.mass / Math.sqrt(dx * dx + dy * dy + BODY_DEPTH_SOFTENING);
	}
	for (const c of sky.comets) {
		if (c.burning) continue;
		const dx = x - c.x;
		const dy = y - c.y;
		s += COMET_DEPTH_MASS / Math.sqrt(dx * dx + dy * dy + COMET_DEPTH_SOFTENING);
	}
	const cur = sky.cursor;
	if (cur.active && sky.mode === "land") {
		const dx = x - cur.wx;
		const dy = y - cur.wy;
		const m = cur.touch ? CURSOR_DEPTH_MASS_TOUCH : CURSOR_DEPTH_MASS_MOUSE;
		s += (cursorWeight * m) / Math.sqrt(dx * dx + dy * dy + CURSOR_DEPTH_SOFTENING);
	}
	return -DEPTH_SCALE * s;
}

// World point with depth z → screen (px)
export function project(sky: Sky, x: number, y: number, z: number): Vec2 {
	const { cam } = sky;
	const S = sky.view.baseS * cam.zoom;
	return [cam.ox + (x - cam.fx) * S, cam.oy + ((y - cam.fy) * COS_T - (z - cam.fz) * SIN_T) * S];
}

// Screen (px) → world point on the plane, ignoring depth (used for the cursor and comet throws)
export function unproject(sky: Sky, sx: number, sy: number): Vec2 {
	const { cam } = sky;
	const S = sky.view.baseS * cam.zoom;
	return [cam.fx + (sx - cam.ox) / S, cam.fy + (sy - cam.oy) / (S * COS_T)];
}

// Spacing radius in world units, so on-screen gaps stay consistent on small screens
export function worldR(b: Body, baseS: number): number {
	return Math.max(b.size, b.minPx / baseS);
}

// A body's screen centre and radius (px)
export function bodyScreen(sky: Sky, b: Body): { x: number; y: number; r: number } {
	const p = project(sky, b.x, b.y, zAt(sky, b.x, b.y));
	return { x: p[0], y: p[1], r: Math.max(b.size * sky.view.baseS * sky.cam.zoom, b.minPx) };
}
