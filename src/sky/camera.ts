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
import { ease } from "./math.ts";
import { zAt } from "./projection.ts";
import type { Camera, Sky } from "./types.ts";

// The camera at boot. The prototype starts at the screen origin and eases to the landing centre, so the
// system drifts in from the top left during the entry glide; kept for parity.
export function initialCamera(): Camera {
	return { ox: 0, oy: 0, fx: 0, fy: 0, fz: 0, zoom: 1 };
}

// Where the camera is heading: the open section's body, or the landing view
export function cameraTarget(sky: Sky): Camera {
	const { w, h } = sky.view;
	const sel = sky.sel;
	if (sky.mode === "zoom" && sel) {
		const anchor = w > PHONE_MAX_WIDTH ? SECTION_ANCHOR_WIDE : SECTION_ANCHOR_PHONE;
		return {
			ox: w * anchor.x,
			oy: h * anchor.y,
			fx: sel.x,
			fy: sel.y,
			fz: zAt(sky, sel.x, sel.y),
			zoom: SECTION_ZOOM,
		};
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
	const { w, h } = sky.view;
	const r = w > PHONE_MAX_WIDTH ? OBJECT_RADIUS_WIDE : OBJECT_RADIUS_PHONE;
	return Math.min(w * r.w, h * r.h);
}
