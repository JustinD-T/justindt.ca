// M5.2 layout is measured again whenever the page geometry can change: resize, orientation change, fonts
// arriving, and theme changes. After each, the grid fits the new width and every knockout box matches its
// element, so grid lines never cross header or footer text.
import { expect, test, type Page } from "@playwright/test";
import { advance, freeze, settleLayout, stillCss } from "./support/freeze.ts";

interface LayoutHook {
	sky: {
		coarse: boolean;
		view: {
			w: number;
			grid: { c: number } | null;
			knock: { left: number; top: number; width: number; height: number }[];
		};
	};
}
type W = { __skyTest: LayoutHook };

async function boot(page: Page): Promise<void> {
	await freeze(page);
	await page.addInitScript(() => {
		(window as unknown as { __skyTest: object }).__skyTest = {};
	});
	await page.goto("/");
	await stillCss(page);
	await settleLayout(page);
	await advance(page, 500);
}

// Every visible knockout element has a box that matches where it is now, and the grid spans the width
async function expectFresh(page: Page): Promise<void> {
	const r = await page.evaluate(() => {
		const v = (window as unknown as W).__skyTest.sky.view;
		const els = [...document.querySelectorAll<HTMLElement>("[data-grid-knockout]")]
			.map((el) => el.getBoundingClientRect())
			.filter((b) => b.width > 0);
		const missing = els.filter(
			(b) =>
				!v.knock.some(
					(k) =>
						Math.abs(k.left - b.left) < 0.5 &&
						Math.abs(k.top - b.top) < 0.5 &&
						Math.abs(k.width - b.width) < 0.5,
				),
		).length;
		return {
			w: v.w,
			inner: innerWidth,
			cols: v.grid ? v.w / v.grid.c : 0,
			missing,
			knocks: v.knock.length,
		};
	});
	expect(r.w).toBe(r.inner);
	// whole columns: the width is a whole number of cells
	expect(Math.abs(r.cols - Math.round(r.cols))).toBeLessThan(1e-6);
	expect(r.missing, "knockout boxes out of date").toBe(0);
	expect(r.knocks).toBeGreaterThan(0);
}

test("a resize lays everything out again", async ({ page }) => {
	await boot(page);
	await expectFresh(page);
	const before = await page.evaluate(() => (window as unknown as W).__skyTest.sky.view.grid!.c);
	await page.setViewportSize({ width: 1000, height: 700 });
	await advance(page, 100);
	await expectFresh(page);
	expect(await page.evaluate(() => (window as unknown as W).__skyTest.sky.view.grid!.c)).not.toBe(before);
});

test("an orientation change lays everything out again", async ({ page }) => {
	await boot(page);
	// the layout is stale until something re-measures it
	await page.evaluate(() => {
		(window as unknown as W).__skyTest.sky.view.knock = [];
		window.dispatchEvent(new Event("orientationchange"));
	});
	await expectFresh(page);
});

test("fonts that finish loading later re-run the layout", async ({ page }) => {
	await boot(page);
	await page.evaluate(() => {
		(window as unknown as W).__skyTest.sky.view.knock = [];
		document.fonts.dispatchEvent(new Event("loadingdone"));
	});
	await expectFresh(page);
});

test("switching theme re-measures the toggle, whose label changes width", async ({ page }) => {
	await boot(page);
	await page.locator("#theme-button").click();
	await advance(page, 100);
	await expectFresh(page);
	await page.locator("#theme-button").click();
	await expectFresh(page);
});

test.describe("a phone turned sideways", () => {
	test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });

	test("stops behaving like a phone once it is wider than 760 px", async ({ page }) => {
		await boot(page);
		expect(await page.evaluate(() => (window as unknown as W).__skyTest.sky.coarse)).toBe(true);
		const phoneHint = await page.locator("#hint").textContent();
		await page.setViewportSize({ width: 844, height: 390 });
		await advance(page, 100);
		await expect
			.poll(() => page.evaluate(() => (window as unknown as W).__skyTest.sky.coarse))
			.toBe(false);
		// the desktop hint replaces the touch hint, and the switch is gone
		await expect(page.locator("#hint")).not.toHaveText(phoneHint ?? "");
		await expect(page.locator("#touch-switch")).toBeHidden();
		await expectFresh(page);
		// and back
		await page.setViewportSize({ width: 390, height: 844 });
		await expect
			.poll(() => page.evaluate(() => (window as unknown as W).__skyTest.sky.coarse))
			.toBe(true);
		await expect(page.locator("#hint")).toHaveText(phoneHint ?? "");
	});
});
