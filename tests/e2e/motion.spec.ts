// M5.1 reduced motion and hidden-tab pause (02-SPEC.md section 11): with prefers-reduced-motion there is no
// entry glide, idle time runs at 0.4, the section object does not auto-rotate, and comets are off (so the
// hint and the phone's Gravity/Comet switch, which offer them, are hidden). A hidden tab stops the frame loop.
import { expect, test, type Page } from "@playwright/test";
import { advance, freeze, settleLayout, stillCss } from "./support/freeze.ts";
import { openView } from "./support/routes.ts";

interface MotionHook {
	sky: {
		t: number;
		timeScale: number;
		rotY: number;
		comets: unknown[];
		bodies: { def: { orbitRadius: number }; x: number; y: number }[];
	};
}
type W = { __skyTest: MotionHook };
const sky = (page: Page) =>
	page.evaluate(() => {
		const s = (window as unknown as W).__skyTest.sky;
		return {
			t: s.t,
			timeScale: s.timeScale,
			rotY: s.rotY,
			comets: s.comets.length,
			offOrbit: Math.max(
				...s.bodies
					.filter((b) => b.def.orbitRadius > 0)
					.map((b) => Math.abs(Math.hypot(b.x, b.y) - b.def.orbitRadius)),
			),
		};
	});

async function boot(page: Page): Promise<void> {
	await freeze(page);
	await page.addInitScript(() => {
		(window as unknown as { __skyTest: object }).__skyTest = {};
	});
	await page.goto("/");
	await stillCss(page);
	await settleLayout(page);
}

test.describe("reduced motion", () => {
	test.use({ reducedMotion: "reduce" });

	test("no entry glide, slower idle time, no hint, and drags throw nothing", async ({ page }) => {
		await boot(page);
		expect((await sky(page)).offOrbit).toBeLessThan(1);
		// the mouse stays off the canvas, so the system is idle
		await advance(page, 8000);
		const s = await sky(page);
		expect(s.timeScale).toBeCloseTo(0.4, 2);
		// past the 6 s hint delay, but the hint offers a comet, so it stays hidden
		expect(await page.locator("#hint").evaluate((el) => getComputedStyle(el).opacity)).toBe("0");
		await page.mouse.move(200, 600);
		await page.mouse.down();
		await page.mouse.move(260, 560, { steps: 5 });
		await page.mouse.up();
		await advance(page, 100);
		expect((await sky(page)).comets).toBe(0);
	});

	test("the section object turns only when dragged", async ({ page }) => {
		await boot(page);
		await openView(page, "about");
		await advance(page, 2000);
		const before = (await sky(page)).rotY;
		await advance(page, 2000);
		expect((await sky(page)).rotY).toBe(before);
	});

	test.describe("on a phone", () => {
		test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
		test("the Gravity/Comet switch is hidden", async ({ page }) => {
			await boot(page);
			await expect(page.locator("#touch-switch")).toBeHidden();
		});
	});
});

test("normal motion keeps the glide, the hint and auto-rotation", async ({ page }) => {
	await boot(page);
	expect((await sky(page)).offOrbit).toBeGreaterThan(500);
	await advance(page, 8000);
	expect(await page.locator("#hint").evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
	await openView(page, "about");
	const before = (await sky(page)).rotY;
	await advance(page, 1000);
	expect((await sky(page)).rotY).toBeGreaterThan(before);
});

test("a hidden tab pauses the frame loop, and it resumes without a jump", async ({ page }) => {
	await boot(page);
	await advance(page, 1000);
	const setHidden = (hidden: boolean) =>
		page.evaluate((h) => {
			Object.defineProperty(document, "hidden", { configurable: true, get: () => h });
			Object.defineProperty(document, "visibilityState", {
				configurable: true,
				get: () => (h ? "hidden" : "visible"),
			});
			document.dispatchEvent(new Event("visibilitychange"));
		}, hidden);
	await setHidden(true);
	// one queued frame notices and stops; after that, time stands still
	await advance(page, 100);
	const paused = (await sky(page)).t;
	await advance(page, 5000);
	expect((await sky(page)).t).toBe(paused);
	await setHidden(false);
	await advance(page, 200);
	const resumed = (await sky(page)).t - paused;
	// about 0.2 s of simulated time, not the 5 s the tab was hidden
	expect(resumed).toBeGreaterThan(0.1);
	expect(resumed).toBeLessThan(0.3);
});
