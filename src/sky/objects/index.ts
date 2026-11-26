// The section objects: built once at boot, drawn for the open section (02-SPEC.md section 8).
import type { AnimationKind } from "../../config/bodies.ts";
import {
	FLYBY_SPHERE_EVERY,
	HAZE_LIGHT_INK_MIX,
	HAZE_SPHERE_EVERY,
	OBJECT_EXTENT,
	OBJECT_LIGHT_ALPHA,
	OBJECT_LINE_WIDTH,
	OBJECT_LINE_WIDTH_LIGHT,
	OBJECT_MIN_ZOOM,
} from "../../config/objects.ts";
import { objectRadius } from "../camera.ts";
import { mix } from "../color.ts";
import { project, zAt } from "../projection.ts";
import type { Sky, Vec3 } from "../types.ts";
import { fibonacciSphere, makeRotation, type ObjectFrame } from "./draw3d.ts";
import { createFlybys, drawFlybys, type Flyby } from "./flybys.ts";
import { createHaze, drawHaze, makeHazeSprite, type Blob } from "./haze.ts";
import { drawMeteors, type Meteor } from "./meteors.ts";
import { createSatellites, drawSatellites, type Satellite } from "./satellites.ts";
import { drawSphere } from "./sphere.ts";
import { createWind, drawWind } from "./wind.ts";

export interface Objects {
	sphere: Vec3[];
	// Every 5th and every 2nd sphere point, for the haze and flyby animations
	sparseSphere: Vec3[];
	halfSphere: Vec3[];
	meteors: Meteor[];
	wind: Vec3[];
	haze: Blob[];
	flybys: Flyby[];
	satellites: Satellite[];
	// Haze sprite cache, keyed by the ink it was drawn in
	sprite: { rgb: string; canvas: HTMLCanvasElement } | null;
}

// Build everything that needs random numbers in the prototype's order (wind, haze, flybys),
// so a seeded run draws exactly the same scene.
export function createObjects(): Objects {
	const sphere = fibonacciSphere();
	const wind = createWind();
	const haze = createHaze();
	const flybys = createFlybys();
	return {
		sphere,
		sparseSphere: sphere.filter((_, i) => i % HAZE_SPHERE_EVERY === 0),
		halfSphere: sphere.filter((_, i) => i % FLYBY_SPHERE_EVERY === 0),
		meteors: [],
		wind,
		haze,
		flybys,
		satellites: createSatellites(),
		sprite: null,
	};
}

// How far from the object's centre a click still counts as on the object (multiplier of R)
export function objectExtent(kind: AnimationKind): number {
	return OBJECT_EXTENT[kind];
}

// Forget in-flight meteors when a section opens
export function resetObjects(objs: Objects): void {
	objs.meteors.length = 0;
}

function hazeSprite(objs: Objects, rgb: string): HTMLCanvasElement {
	if (!objs.sprite || objs.sprite.rgb !== rgb) objs.sprite = { rgb, canvas: makeHazeSprite(rgb) };
	return objs.sprite.canvas;
}

export function drawObject(ctx: CanvasRenderingContext2D, sky: Sky, objs: Objects, dt: number): void {
	const sel = sky.sel;
	if (!sel || sky.zoomT < OBJECT_MIN_ZOOM) return;
	const { col, light, lightObjectInkMix } = sky.paint;
	const ink = col[sel.def.ink];
	const C = project(sky, sel.x, sel.y, zAt(sky, sel.x, sel.y));
	const f: ObjectFrame = {
		ctx,
		rot: makeRotation(sky.rotX, sky.rotY),
		C,
		R: objectRadius(sky),
		// on light paper the objects use a deeper ink and stronger alpha so they stay visible
		tint: light ? mix(ink, col.ink, lightObjectInkMix) : ink,
		A: sky.zoomT * (light ? OBJECT_LIGHT_ALPHA : 1),
		light,
		zoomT: sky.zoomT,
		t: sky.t,
		dt,
	};
	ctx.lineWidth = light ? OBJECT_LINE_WIDTH_LIGHT : OBJECT_LINE_WIDTH;
	switch (sky.animation) {
		case "meteors":
			return drawMeteors(f, objs.sphere, objs.meteors);
		case "wind":
			return drawWind(f, objs.wind);
		case "haze":
			return drawHaze(
				f,
				objs.haze,
				objs.sparseSphere,
				hazeSprite(objs, light ? mix(ink, col.ink, HAZE_LIGHT_INK_MIX) : ink),
			);
		case "flybys":
			return drawFlybys(f, objs.halfSphere, objs.flybys);
		case "satellites":
			return drawSatellites(f, objs.sphere, objs.satellites);
		default:
			return drawSphere(f, objs.sphere);
	}
}
