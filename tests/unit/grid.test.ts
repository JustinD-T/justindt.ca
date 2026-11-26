import { describe, expect, it } from "vitest";
import { gridFor, landingFit, snapSlipHeight, snapSlipWidth } from "../../src/sky/grid.ts";

// Expected values were measured from reference/orbit-prototype.html running at 1440×900.
describe("grid sizing", () => {
	it("matches the prototype at 1440×900", () => {
		const g = gridFor(1440, 900);
		expect(g.n).toBe(31);
		expect(g.c).toBeCloseTo(46.45161290322581, 12);
		expect(g.y0).toBeCloseTo(-177.0967741935484, 12);
		expect(g.rows).toBe(28);
	});

	it("uses whole columns that span the width exactly, with smaller cells on phones", () => {
		for (const [w, h] of [
			[1280, 800],
			[1024, 768],
			[390, 844],
			[360, 640],
		] as const) {
			const g = gridFor(w, h);
			expect(g.n * g.c).toBeCloseTo(w, 9);
			expect(g.c).toBeGreaterThan(w > 760 ? 40 : 28);
			expect(g.c).toBeLessThan(w > 760 ? 53 : 40);
			// partial rows split evenly top and bottom
			const rest = h - g.off - Math.floor((h - g.off) / g.c) * g.c;
			expect(rest).toBeCloseTo(g.off, 9);
		}
	});

	it("never has fewer than 6 columns", () => {
		expect(gridFor(100, 400).n).toBe(6);
	});
});

describe("name slip snapping", () => {
	const g = gridFor(1440, 900);

	it("widens to whole cells but stops before the nav", () => {
		expect(snapSlipWidth(495.2, g.c, 1160)).toBeCloseTo(11 * g.c, 9);
		// a nav at 300 px leaves room for floor((300 − 8) / c) = 6 cells
		expect(snapSlipWidth(495.2, g.c, 300)).toBeCloseTo(6 * g.c, 9);
	});

	it("snaps the bottom to the first grid line at or below the content bottom minus 4 px", () => {
		// prototype: content bottom about 101 px → off + 2c = 101.613 px (the DOM then rounds to 101.609, 1/64 px units)
		expect(snapSlipHeight(g, 101)).toBeCloseTo(101.6129032, 6);
		expect(snapSlipHeight(g, g.off + 2 * g.c + 4)).toBeCloseTo(g.off + 2 * g.c, 9);
		expect(snapSlipHeight(g, g.off + 2 * g.c + 4.01)).toBeCloseTo(g.off + 3 * g.c, 9);
	});
});

describe("landing fit", () => {
	it("centres the band and fits the outer orbit (prototype at 1440×900)", () => {
		const fit = landingFit(1440, 101.609375, 858.859375);
		expect(fit.landOx).toBe(720);
		expect(fit.landOy).toBeCloseTo(480.234375, 6);
		expect(fit.baseS).toBeCloseTo(1.1451537744641191, 9);
	});

	it("is limited by width on narrow screens", () => {
		const fit = landingFit(390, 150, 2000);
		expect(fit.baseS).toBeCloseTo((390 * 0.47) / 435, 12);
	});
});
