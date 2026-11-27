// Owner requests after M5 (2026-11-26):
// 1. Comet hint: on returning to the landing view from a section, if no comet has been thrown 20 s after first
//    arriving, "Click and drag to throw a comet" shows until the first throw. Never on phones or under reduced
//    motion, and never while a section is open.
// 2. The fly-in plays every time the landing page is entered: on every load and reload, and when the browser
//    restores the page from its back-forward cache. Not when returning from a section in place.
import { expect, test, type Page } from "@playwright/test";
import { advance, freeze, settleLayout, stillCss } from "./support/freeze.ts";
import { openView, VIEW_URL } from "./support/routes.ts";

interface Hook {
	sky: { t: number; bodies: { def: { orbitRadius: number }; x: number; y: number }[] };
}
type W = { __skyTest: Hook };

async function boot(page: Page, url = "/"): Promise<void> {
	await freeze(page);
	await page.addInitScript(() => {
		(window as unknown as { __skyTest: object }).__skyTest = {};
	});
	await page.goto(url);
	await stillCss(page);
	if (url === "/") await settleLayout(page);
}

const cometHint = (page: Page) => page.locator("#comet-hint").evaluate((el) => getComputedStyle(el).opacity);
const idleHint = (page: Page) => page.locator("#hint").evaluate((el) => getComputedStyle(el).opacity);
const offOrbit = (page: Page) =>
	page.evaluate(() =>
		Math.max(
			...(window as unknown as W).__skyTest.sky.bodies
				.filter((b) => b.def.orbitRadius > 0)
				.map((b) => Math.abs(Math.hypot(b.x, b.y) - b.def.orbitRadius)),
		),
	);

async function throwComet(page: Page): Promise<void> {
	await page.mouse.move(200, 650);
	await page.mouse.down();
	await page.mouse.move(320, 600, { steps: 6 });
	await page.mouse.up();
	await advance(page, 50);
}

test.describe("comet hint", () => {
	test("never shows on the landing view before a visit to a section, however long they stay", async ({
		page,
	}) => {
		await boot(page);
		await advance(page, 30_000);
		expect(await cometHint(page)).toBe("0");
	});

	test("shows on returning after 20 s without a throw, hides in sections, and goes for good after a throw", async ({
		page,
	}) => {
		await boot(page);
		await advance(page, 5000);
		// back before 20 s: not yet
		await openView(page, "about");
		await advance(page, 2000);
		await openView(page, "landing");
		await advance(page, 1000);
		expect(await cometHint(page)).toBe("0");
		// once 20 s have passed since arriving, it shows, in place of the idle hint
		await advance(page, 15_000);
		expect(await cometHint(page)).toBe("1");
		expect(await idleHint(page)).toBe("0");
		await expect(page.locator("#comet-hint")).toBeVisible();
		// hidden while a section is open
		await openView(page, "cv");
		await advance(page, 100);
		expect(await cometHint(page)).toBe("0");
		await openView(page, "landing");
		await advance(page, 100);
		expect(await cometHint(page)).toBe("1");
		// the first throw dismisses it, and it never comes back
		await throwComet(page);
		expect(await cometHint(page)).toBe("0");
		await openView(page, "about");
		await advance(page, 500);
		await openView(page, "landing");
		await advance(page, 5000);
		expect(await cometHint(page)).toBe("0");
	});

	test("arriving on a section page and returning after 20 s shows it straight away", async ({ page }) => {
		await boot(page, VIEW_URL.about);
		await advance(page, 21_000);
		await page.locator("#panel .back").click();
		await advance(page, 100);
		expect(await cometHint(page)).toBe("1");
	});

	test("a comet thrown before returning means it never shows", async ({ page }) => {
		await boot(page);
		await advance(page, 5000);
		await throwComet(page);
		await advance(page, 20_000);
		await openView(page, "about");
		await openView(page, "landing");
		await advance(page, 2000);
		expect(await cometHint(page)).toBe("0");
	});

	test.describe("on a phone", () => {
		test.use({ viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true });
		test("never shows", async ({ page }) => {
			await boot(page);
			await advance(page, 21_000);
			await openView(page, "about");
			await openView(page, "landing");
			await advance(page, 1000);
			expect(await cometHint(page)).toBe("0");
		});
	});

	test.describe("with reduced motion", () => {
		test.use({ reducedMotion: "reduce" });
		test("never shows (comets are off)", async ({ page }) => {
			await boot(page);
			await advance(page, 21_000);
			await openView(page, "about");
			await openView(page, "landing");
			await advance(page, 1000);
			expect(await cometHint(page)).toBe("0");
		});
	});
});

test.describe("fly-in on every entry", () => {
	test("plays on a reload of the landing page, even after visiting a section", async ({ page }) => {
		await boot(page);
		await advance(page, 6000);
		await openView(page, "about");
		await openView(page, "landing");
		await page.reload();
		await settleLayout(page);
		expect(await offOrbit(page)).toBeGreaterThan(500);
	});

	test("does not replay when returning from a section in place", async ({ page }) => {
		await boot(page);
		await advance(page, 6000);
		await openView(page, "about");
		await advance(page, 1000);
		await openView(page, "landing");
		await advance(page, 100);
		expect(await offOrbit(page)).toBeLessThan(100);
	});

	test("replays when the browser restores the landing page from its back-forward cache", async ({
		page,
	}) => {
		await boot(page);
		await advance(page, 8000);
		expect(await offOrbit(page)).toBeLessThan(100);
		const tBefore = await page.evaluate(() => (window as unknown as W).__skyTest.sky.t);
		await page.evaluate(() =>
			window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })),
		);
		expect(await offOrbit(page)).toBeGreaterThan(500);
		// the clock keeps running (time-based hints are unaffected), and the bodies glide back in
		expect(await page.evaluate(() => (window as unknown as W).__skyTest.sky.t)).toBeGreaterThanOrEqual(
			tBefore,
		);
		await advance(page, 8000);
		expect(await offOrbit(page)).toBeLessThan(100);
	});

	test("a back-forward restore inside a section does not replay it", async ({ page }) => {
		await boot(page, VIEW_URL.about);
		await advance(page, 1000);
		await page.evaluate(() =>
			window.dispatchEvent(new PageTransitionEvent("pageshow", { persisted: true })),
		);
		expect(await offOrbit(page)).toBeLessThan(100);
	});
});
