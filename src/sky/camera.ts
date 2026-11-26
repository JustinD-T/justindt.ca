// Landing and section camera targets, easing, and section object sizing (02-SPEC.md section 8).
import {
	CAMERA_RATE,
	OBJECT_RADIUS_PHONE,
	OBJECT_RADIUS_WIDE,
	PHONE_MAX_WIDTH,
	SECTION_ANCHOR_PHONE,
	SECTION_ANCHOR_WIDE,
	SECTION_ZOOM,
} from "../config/layout.ts";
import { OBJECT_EXTENT } from "../config/objects.ts";
import { ease } from "./math.ts";
import { zAt } from "./projection.ts";
import type { Camera, Sky } from "./types.ts";

// The camera at boot. The prototype starts at the screen origin and eases to the landing centre, so the
// system drifts in from the top left during the entry glide; kept for parity.
export function initialCamera(): Camera {
	return { ox: 0, oy: 0, fx: 0, fy: 0, fz: 0, zoom: 1 };
}

// Keep an object of radius r and extent ext within [top, bottom]: move it down or up if it pokes out,
// and shrink it only when the band is too short to hold it at all (docs/DECISIONS.md L4)
export function fitInBand(
	y: number,
	r: number,
	ext: number,
	top: number,
	bottom: number,
): { y: number; r: number } {
	if (bottom <= top) return { y, r };
	const half = (bottom - top) / 2;
	const R = r * ext > half ? half / ext : r;
	let Y = Math.max(y, top + R * ext);
	Y = Math.min(Y, bottom - R * ext);
	return { y: Y, r: R };
}

// Where the open section's object sits on screen (px) and its radius (px). The spec's anchor and size,
// fitted into the band between the slip and the footer or bottom sheet.
export function sectionPlacement(sky: Sky): { x: number; y: number; r: number } {
	const { w, h, objTop, objBottom } = sky.view;
	const wide = w > PHONE_MAX_WIDTH;
	const anchor = wide ? SECTION_ANCHOR_WIDE : SECTION_ANCHOR_PHONE;
	const size = wide ? OBJECT_RADIUS_WIDE : OBJECT_RADIUS_PHONE;
	const fit = fitInBand(
		h * anchor.y,
		Math.min(w * size.w, h * size.h),
		OBJECT_EXTENT[sky.animation],
		objTop,
		objBottom,
	);
	return { x: w * anchor.x, y: fit.y, r: fit.r };
}

// Where the camera is heading: the open section's body, or the landing view
export function cameraTarget(sky: Sky): Camera {
	const sel = sky.sel;
	if (sky.mode === "zoom" && sel) {
		const p = sectionPlacement(sky);
		return { ox: p.x, oy: p.y, fx: sel.x, fy: sel.y, fz: zAt(sky, sel.x, sel.y), zoom: SECTION_ZOOM };
	}
	return { ox: sky.view.landOx, oy: sky.view.landOy, fx: 0, fy: 0, fz: 0, zoom: 1 };
}

// Ease the camera and the zoom progress toward their targets
export function updateCamera(sky: Sky, dt: number): void {
	const tgt = cameraTarget(sky);
	const cam = sky.cam;
	cam.ox = ease(cam.ox, tgt.ox, dt, CAMERA_RATE);
	cam.oy = ease(cam.oy, tgt.oy, dt, CAMERA_RATE);
	cam.fx = ease(cam.fx, tgt.fx, dt, CAMERA_RATE);
	cam.fy = ease(cam.fy, tgt.fy, dt, CAMERA_RATE);
	cam.fz = ease(cam.fz, tgt.fz, dt, CAMERA_RATE);
	cam.zoom = ease(cam.zoom, tgt.zoom, dt, CAMERA_RATE);
	sky.zoomT = ease(sky.zoomT, sky.mode === "zoom" ? 1 : 0, dt, CAMERA_RATE);
}

// Jump straight to the target (used when a page loads already inside a section)
export function snapCamera(sky: Sky): void {
	Object.assign(sky.cam, cameraTarget(sky));
	sky.zoomT = sky.mode === "zoom" ? 1 : 0;
}

// Radius of the section object on screen (px)
export function objectRadius(sky: Sky): number {
	return sectionPlacement(sky).r;
}
