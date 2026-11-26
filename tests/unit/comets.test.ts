import { describe, expect, it } from "vitest";
import { COMET_BURN_TIME, COMET_LIFETIME, MAX_COMETS } from "../../src/config/physics.ts";
import { mix } from "../../src/sky/color.ts";
import { spawnComet, stepComets } from "../../src/sky/comets.ts";
import { advance, separate } from "../../src/sky/sim.ts";
import { createSky } from "../../src/sky/state.ts";
import type { Sky } from "../../src/sky/types.ts";

function landedSky(): Sky {
	const sky = createSky({ entry: false, width: 1440, height: 900, baseS: 1.145 });
	Object.assign(sky.view, { landOx: 720, landOy: 480 });
	Object.assign(sky.cam, { ox: 720, oy: 480 });
	return sky;
}

describe("colour mixing", () => {
	it("mixes triplets channel by channel and rounds", () => {
		expect(mix("216, 218, 232", "255,255,255", 0.42)).toBe("232,234,242");
		expect(mix("0,0,0", "255,255,255", 0.5)).toBe("128,128,128");
	});
});

describe("comets", () => {
	it("keeps at most three, dropping the oldest", () => {
		const sky = landedSky();
		for (let i = 0; i < 5; i++) spawnComet(sky, 100 + i, 100, 200, 200);
		expect(sky.comets.length).toBe(MAX_COMETS);
		expect(sky.comets[0]!.x).toBeGreaterThan(sky.comets.at(-1)!.x - 10);
	});

	it("throws along the drag at 1.8× the drag length in world units", () => {
		const sky = landedSky();
		spawnComet(sky, 720, 480, 720 + 114.5, 480);
		expect(sky.comets[0]!.vx).toBeCloseTo((114.5 / 1.145) * 1.8, 6);
		expect(sky.comets[0]!.vy).toBeCloseTo(0, 9);
	});

	it("burns up instantly on contact with the central body", () => {
		const sky = landedSky();
		spawnComet(sky, 720, 480, 720, 480);
		const k = sky.comets[0]!;
		k.x = 5;
		k.y = 0;
		separate(sky);
		expect(k.burning).toBe(true);
		expect(k.burn).toBe(COMET_BURN_TIME);
	});

	it("burns out after resting against an orbiting body for about two seconds", () => {
		const sky = landedSky();
		const body = sky.bodies.find((b) => b.def.id === "cv")!;
		spawnComet(sky, 0, 0, 0, 0);
		const k = sky.comets[0]!;
		let t = 0;
		// pin the comet just outside the body's surface, as if pressed against it
		while (!k.burning && t < 5) {
			k.x = body.x + 12;
			k.y = body.y;
			k.vx = k.vy = 0;
			stepComets(sky, 1 / 180);
			t += 1 / 180;
		}
		expect(k.burning).toBe(true);
		expect(t).toBeGreaterThan(1.8);
		expect(t).toBeLessThan(2.3);
	});

	it("lives a fixed 14 seconds when left alone", () => {
		const sky = landedSky();
		spawnComet(sky, 0, 0, 0, 0);
		const k = sky.comets[0]!;
		// far away, so gravity and contact never matter
		k.x = 2000;
		let t = 0;
		while (!k.burning && t < 20) {
			k.x = 2000;
			k.y = 0;
			k.vx = k.vy = 0;
			stepComets(sky, 1 / 60);
			t += 1 / 60;
		}
		expect(t).toBeCloseTo(COMET_LIFETIME, 1);
	});

	it("bends the depth field and the bodies while alive", () => {
		const sky = landedSky();
		const cv = sky.bodies.find((b) => b.def.id === "cv")!;
		const control = landedSky();
		spawnComet(sky, 0, 0, 0, 0);
		sky.comets[0]!.x = cv.x + 30;
		sky.comets[0]!.y = cv.y;
		for (let i = 0; i < 10; i++) {
			advance(sky, 1 / 60);
			advance(control, 1 / 60);
		}
		const cvControl = control.bodies.find((b) => b.def.id === "cv")!;
		expect(Math.hypot(cv.x - cvControl.x, cv.y - cvControl.y)).toBeGreaterThan(0.1);
	});
});
