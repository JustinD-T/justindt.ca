import { afterEach, describe, expect, it, vi } from "vitest";
import { createObjects, objectExtent } from "../../src/sky/objects/index.ts";
import { makeRotation } from "../../src/sky/objects/draw3d.ts";

// Seeded generator (mulberry32), so both builders see the same random numbers in the same order
function seeded(seed: number): () => number {
	let a = seed >>> 0;
	return () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
}

// Copied verbatim from reference/orbit-prototype.html (section objects), so the port can be compared exactly
function prototypeObjects() {
	const PI = Math.PI;
	const rand = (a: number, b: number) => a + Math.random() * (b - a);
	function gauss() {
		return Math.sqrt(-2 * Math.log(Math.random() + 1e-9)) * Math.cos(2 * PI * Math.random());
	}
	function norm(v: number[]) {
		const l = Math.hypot(v[0]!, v[1]!, v[2]!) || 1;
		return [v[0]! / l, v[1]! / l, v[2]! / l];
	}
	function cross(a: number[], b: number[]) {
		return [a[1]! * b[2]! - a[2]! * b[1]!, a[2]! * b[0]! - a[0]! * b[2]!, a[0]! * b[1]! - a[1]! * b[0]!];
	}
	function randUnit() {
		return norm([gauss(), gauss(), gauss()]);
	}
	const SPHERE: number[][] = [];
	for (let i = 0, n = 700; i < n; i++) {
		const y = 1 - (i / (n - 1)) * 2,
			r = Math.sqrt(1 - y * y),
			a = i * 2.39996;
		SPHERE.push([Math.cos(a) * r, y, Math.sin(a) * r]);
	}
	const WIND = Array.from({ length: 300 }, () => [
		rand(-1.3, 1.3),
		[-0.3, 0, 0.3][Math.floor(Math.random() * 3)]! + rand(-0.06, 0.06),
		rand(-1.3, 1.3),
	]);
	const HAZE = Array.from({ length: 240 }, () => ({
		p: [gauss() * 0.45, gauss() * 0.45, gauss() * 0.45],
		s: rand(0.08, 0.22),
		ph: rand(0, 2 * PI),
	}));
	const FLYBYS = Array.from({ length: 5 }, (_, i) => {
		const d = randUnit(),
			n = norm(cross(d, randUnit()));
		return { d, n, b: 0.42 + i * 0.22, sp: rand(0.35, 0.6), s: rand(-2.4, 2.4) };
	});
	const SATS = [0, 1, 2].map((i) => {
		const a = norm([Math.cos(i * 2.1), 0.15 + i * 0.35, Math.sin(i * 2.1)]);
		const e1 = norm(cross(a, [0, 1, 0.01])),
			e2 = cross(a, e1);
		return { e1, e2, r: 1.3 + i * 0.16, w: 0.9 - i * 0.2, th: i * 2 };
	});
	return { SPHERE, WIND, HAZE, FLYBYS, SATS };
}

afterEach(() => {
	vi.restoreAllMocks();
});

describe("section objects", () => {
	it("are built bit-for-bit like the prototype from the same random sequence", () => {
		vi.spyOn(Math, "random").mockImplementation(seeded(12345));
		const proto = prototypeObjects();
		vi.spyOn(Math, "random").mockImplementation(seeded(12345));
		const port = createObjects();
		expect(port.sphere).toEqual(proto.SPHERE);
		expect(port.wind).toEqual(proto.WIND);
		expect(port.haze).toEqual(proto.HAZE);
		expect(port.flybys).toEqual(proto.FLYBYS);
		expect(port.satellites).toEqual(proto.SATS);
		expect(port.sparseSphere.length).toBe(140);
		expect(port.halfSphere.length).toBe(350);
	});

	it("rotation keeps vectors unit length and matches the prototype's formula", () => {
		const rot = makeRotation(-0.4, 1.1);
		const v = rot([0.6, 0, 0.8]);
		expect(Math.hypot(...v)).toBeCloseTo(1, 12);
		const [cy, sy, cx, sx] = [Math.cos(1.1), Math.sin(1.1), Math.cos(-0.4), Math.sin(-0.4)];
		const x = 0.6 * cy + 0.8 * sy;
		const z1 = -0.6 * sy + 0.8 * cy;
		expect(v).toEqual([x, 0 * cx - z1 * sx, 0 * sx + z1 * cx]);
	});

	it("uses the click-off extents from the spec", () => {
		expect(objectExtent("sphere")).toBe(1.2);
		expect(objectExtent("meteors")).toBe(1.5);
		expect(objectExtent("haze")).toBe(1.4);
		expect(objectExtent("wind")).toBe(1.6);
		expect(objectExtent("flybys")).toBe(1.7);
		expect(objectExtent("satellites")).toBe(1.8);
	});
});
