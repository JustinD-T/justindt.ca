import { describe, expect, it } from "vitest";
import { BODY_SCALE } from "../../src/config/bodies.ts";
import {
	COS_T,
	ENTRY_DISTANCE,
	MAX_FRAME_DT,
	OMEGA_BASE,
	SEPARATION_GAP_PX,
} from "../../src/config/physics.ts";
import {
	cameraTarget,
	fitInBand,
	objectRadius,
	sectionPlacement,
	updateCamera,
} from "../../src/sky/camera.ts";
import { project, unproject, worldR, zAt } from "../../src/sky/projection.ts";
import { advance, separate } from "../../src/sky/sim.ts";
import { createSky } from "../../src/sky/state.ts";

describe("projection", () => {
	it("unproject inverts project on the plane at the camera's depth", () => {
		const sky = createSky({ baseS: 1.3 });
		Object.assign(sky.cam, { ox: 400, oy: 300, fx: 20, fy: -10, fz: -5, zoom: 2 });
		const [sx, sy] = project(sky, 123, -45, sky.cam.fz);
		const [x, y] = unproject(sky, sx, sy);
		expect(x).toBeCloseTo(123, 9);
		expect(y).toBeCloseTo(-45, 9);
	});

	it("depth is a well: deepest at the central body, rising with distance", () => {
		const sky = createSky({ entry: false });
		const centre = zAt(sky, 0, 0);
		expect(centre).toBeLessThan(zAt(sky, 600, 0));
		expect(zAt(sky, 600, 0)).toBeLessThan(zAt(sky, 2000, 0));
	});

	it("the cursor dents the plane only on the landing view, scaled by its weight", () => {
		const sky = createSky({ entry: false });
		const before = zAt(sky, 500, 500);
		Object.assign(sky.cursor, { active: true, wx: 500, wy: 500 });
		const dented = zAt(sky, 500, 500);
		expect(dented).toBeLessThan(before);
		expect(zAt(sky, 500, 500, 0)).toBeCloseTo(before, 12);
		sky.mode = "zoom";
		expect(zAt(sky, 500, 500)).toBeCloseTo(before, 12);
	});

	it("spacing radius never lets a body shrink below its minimum pixel size", () => {
		const sky = createSky();
		const small = sky.bodies.find((b) => b.def.id === "skylark")!;
		expect(small.size).toBeCloseTo(5 * BODY_SCALE, 12);
		expect(worldR(small, 0.1)).toBeCloseTo(small.minPx / 0.1, 9);
		expect(worldR(small, 100)).toBe(small.size);
	});
});

describe("bodies", () => {
	it("start beyond the edge with an entry glide, or on their orbits without one", () => {
		const glide = createSky({ entry: true });
		const still = createSky({ entry: false });
		for (let i = 1; i < glide.bodies.length; i++) {
			const g = glide.bodies[i]!;
			const s = still.bodies[i]!;
			const R = g.def.orbitRadius;
			expect(Math.hypot(s.x, s.y)).toBeCloseTo(R, 9);
			expect(Math.hypot(g.x, g.y)).toBeGreaterThan(R + ENTRY_DISTANCE * 0.9);
			expect(g.delay).toBeGreaterThan(0);
			expect(s.delay).toBe(0);
			expect(g.omega).toBeCloseTo(OMEGA_BASE * Math.sqrt(125 / R), 12);
		}
	});

	it("bodies sharing an orbit sit opposite each other", () => {
		const sky = createSky({ entry: false });
		const a = sky.bodies.find((b) => b.def.id === "skylark")!;
		const b = sky.bodies.find((b) => b.def.id === "quantum")!;
		expect(a.x).toBeCloseTo(-b.x, 9);
		expect(a.y).toBeCloseTo(-b.y, 9);
	});

	it("settle onto their orbits and never overlap during a long run", () => {
		const sky = createSky({ entry: true, baseS: 1.1 });
		const gap = SEPARATION_GAP_PX / sky.view.baseS;
		for (let f = 0; f < 60 * 20; f++) {
			advance(sky, 1 / 60);
			if (f < 300) continue;
			const bs = sky.bodies;
			for (let i = 0; i < bs.length; i++)
				for (let j = i + 1; j < bs.length; j++) {
					const a = bs[i]!;
					const b = bs[j]!;
					const d = Math.hypot(b.x - a.x, (b.y - a.y) * COS_T);
					expect(d).toBeGreaterThan(worldR(a, 1.1) + worldR(b, 1.1) + gap - 1e-6);
				}
		}
		// A spring chasing a circular target settles slightly outside it, at r = K·R / (K − ω²): about 3% out
		for (const b of sky.bodies.slice(1)) {
			const r = Math.hypot(b.x, b.y);
			expect(Math.abs(r - b.def.orbitRadius) / b.def.orbitRadius).toBeLessThan(0.05);
		}
		expect(sky.bodies[0]!.x).toBe(0);
		expect(sky.bodies[0]!.y).toBe(0);
	});

	it("hard separation pushes an overlapping pair apart but never moves the centre", () => {
		const sky = createSky({ entry: false, baseS: 1 });
		const centre = sky.bodies[0]!;
		const b = sky.bodies[1]!;
		b.x = 1;
		b.y = 0;
		separate(sky);
		expect(centre.x).toBe(0);
		expect(centre.y).toBe(0);
		expect(Math.hypot(b.x, b.y * COS_T)).toBeGreaterThan(worldR(centre, 1) + worldR(b, 1));
	});

	it("caps a long frame at MAX_FRAME_DT", () => {
		const sky = createSky();
		expect(advance(sky, 5)).toBe(MAX_FRAME_DT);
		expect(sky.t).toBe(MAX_FRAME_DT);
	});
});

describe("camera", () => {
	it("targets the landing centre, then the open section's body at zoom 4.5", () => {
		const sky = createSky({ entry: false, width: 1440, height: 900 });
		sky.view.landOx = 720;
		sky.view.landOy = 480;
		expect(cameraTarget(sky)).toMatchObject({ ox: 720, oy: 480, zoom: 1 });
		sky.mode = "zoom";
		sky.sel = sky.bodies[3]!;
		const t = cameraTarget(sky);
		expect(t.ox).toBeCloseTo(288, 9);
		expect(t.oy).toBeCloseTo(486, 9);
		expect(t.zoom).toBe(4.5);
		for (let i = 0; i < 300; i++) updateCamera(sky, 1 / 60);
		expect(sky.zoomT).toBeGreaterThan(0.99);
	});

	it("sizes the section object for wide screens and phones", () => {
		expect(objectRadius(createSky({ width: 1440, height: 900 }))).toBeCloseTo(144, 9);
		expect(objectRadius(createSky({ width: 390, height: 844 }))).toBeCloseTo(71.74, 9);
	});
});

describe("section object fit (M1.9 L4)", () => {
	it("leaves the spec's position alone when it already fits", () => {
		expect(fitInBand(486, 144, 1.8, 113, 847)).toEqual({ y: 486, r: 144 });
	});

	it("moves the object down out from under the slip, keeping its size", () => {
		const f = fitInBand(211, 72, 1.5, 140, 500);
		expect(f.r).toBe(72);
		expect(f.y - f.r * 1.5).toBeCloseTo(140, 9);
	});

	it("shrinks the object only when the band cannot hold it, and centres it", () => {
		const f = fitInBand(211, 72, 1.8, 120, 300);
		expect(f.r * 1.8 * 2).toBeCloseTo(180, 9);
		expect(f.y).toBeCloseTo(210, 9);
	});

	it("uses the band in the camera target, so the camera and the click-off test agree", () => {
		const sky = createSky({ entry: false, width: 390, height: 844 });
		Object.assign(sky.view, { objTop: 150, objBottom: 330 });
		sky.mode = "zoom";
		sky.sel = sky.bodies[1]!;
		sky.animation = "meteors";
		const p = sectionPlacement(sky);
		expect(cameraTarget(sky).oy).toBe(p.y);
		expect(objectRadius(sky)).toBe(p.r);
		expect(p.y - p.r * 1.5).toBeGreaterThanOrEqual(150 - 1e-9);
		expect(p.y + p.r * 1.5).toBeLessThanOrEqual(330 + 1e-9);
	});
});
