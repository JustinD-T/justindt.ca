// M1.8 interaction tests: real pointer and keyboard input against the port, with a frozen clock so every run
// sees the same frames. Simulation state is read through the test-only window.__skyTest hook (src/sky/index.ts).
import { expect, test, type Page } from "@playwright/test";
import { advance, freeze, settleLayout, stillCss, waitFor } from "./support/freeze.ts";

interface ScreenBody {
	x: number;
	y: number;
	r: number;
}
interface Hook {
	sky: {
		hovered: { def: { id: string } } | null;
		timeScale: number;
		mode: string;
		view: { baseS: number };
		comets: { x: number; y: number; vx: number; vy: number; burning: boolean; life: number }[];
		bodies: {
			def: { id: string; orbitRadius: number };
			x: number;
			y: number;
			size: number;
			minPx: number;
		}[];
	};
	bodyScreen(id: string): ScreenBody | null;
}
declare global {
	interface Window {
		__skyTest: Hook;
	}
}

const FRAME = 1000 / 60;

async function landed(page: Page): Promise<void> {
	await freeze(page);
	await page.addInitScript(() => {
		(window as unknown as { __skyTest: object }).__skyTest = {};
	});
	await page.goto("/");
	await stillCss(page);
	await settleLayout(page);
	await advance(page, 6000);
}

const screenOf = (page: Page, id: string) => page.evaluate((i) => window.__skyTest.bodyScreen(i)!, id);

// A point at least `clear` px from every body's hover zone, searched on rings around a centre
async function emptyPoint(page: Page, cx: number, cy: number, radius: number, clear = 30) {
	return page.evaluate(
		({ cx, cy, radius, clear }) => {
			const hook = window.__skyTest;
			const ids = hook.sky.bodies.map((b) => b.def.id);
			for (let k = 0; k < 72; k++) {
				const a = (k / 72) * 2 * Math.PI;
				const x = cx + Math.cos(a) * radius;
				const y = cy + Math.sin(a) * radius;
				const ok = ids.every((id) => {
					const s = hook.bodyScreen(id)!;
					return Math.hypot(x - s.x, y - s.y) > s.r + 14 + clear;
				});
				if (ok) return { x, y };
			}
			throw new Error("no empty point found");
		},
		{ cx, cy, radius, clear },
	);
}

async function drag(page: Page, from: { x: number; y: number }, to: { x: number; y: number }) {
	await page.mouse.move(from.x, from.y);
	await page.mouse.down();
	for (let i = 1; i <= 8; i++) {
		await page.mouse.move(from.x + ((to.x - from.x) * i) / 8, from.y + ((to.y - from.y) * i) / 8);
	}
	await page.mouse.up();
}

test.describe("landing interactions", () => {
	test.beforeEach(async ({ page }) => landed(page));

	test("hovering a body slows time and draws its annotation", async ({ page }) => {
		const s = await screenOf(page, "pha");
		// the annotation sits up and to the side of the body (flipped left near the right edge)
		const dir = s.x > 1440 - 230 ? -1 : 1;
		const clip = {
			x: dir > 0 ? s.x + s.r + 20 : s.x - s.r - 150,
			y: s.y - s.r - 50,
			width: 130,
			height: 40,
		};
		const before = await page.screenshot({ clip });
		await page.mouse.move(s.x, s.y);
		await advance(page, FRAME);
		expect(await page.evaluate(() => window.__skyTest.sky.hovered?.def.id)).toBe("pha");
		const after = await page.screenshot({ clip });
		expect(after.equals(before)).toBe(false);
		await advance(page, 1500);
		expect(await page.evaluate(() => window.__skyTest.sky.timeScale)).toBeLessThan(0.4);
		await expect(page.locator("#sky")).toHaveCSS("cursor", "pointer");
	});

	test("clicking a body opens its section", async ({ page }) => {
		const s = await screenOf(page, "delft");
		await page.mouse.click(s.x, s.y);
		await waitFor(page, () => document.body.classList.contains("zoomed"));
		expect(new URL(page.url()).hash).toBe("#delft");
		await expect(page.locator('#panel [data-view="delft"]')).toBeVisible();
		await expect(page.locator('#panel [data-view="about"]')).toBeHidden();
	});

	test("dragging across empty space throws a comet", async ({ page }) => {
		const from = await emptyPoint(page, 720, 480, 600);
		await drag(page, from, { x: from.x + 100, y: from.y - 60 });
		expect(await page.evaluate(() => window.__skyTest.sky.comets.length)).toBe(1);
		await advance(page, 500);
		expect(await page.evaluate(() => window.__skyTest.sky.comets[0]!.burning)).toBe(false);
	});

	test("a short drag does not throw, and at most three comets live at once", async ({ page }) => {
		const from = await emptyPoint(page, 720, 480, 600);
		await drag(page, from, { x: from.x + 10, y: from.y });
		expect(await page.evaluate(() => window.__skyTest.sky.comets.length)).toBe(0);
		for (let i = 0; i < 4; i++) {
			const p = await emptyPoint(page, 720, 480, 600 - i * 15);
			await drag(page, p, { x: p.x + 80, y: p.y });
			await advance(page, FRAME);
		}
		expect(await page.evaluate(() => window.__skyTest.sky.comets.length)).toBe(3);
	});

	test("a comet touching the central body burns up", async ({ page }) => {
		const c = await screenOf(page, "about");
		const from = await emptyPoint(page, c.x, c.y, c.r + 40, 4);
		// aim straight at the centre
		await drag(page, from, { x: from.x + (c.x - from.x) * 0.5, y: from.y + (c.y - from.y) * 0.5 });
		expect(await page.evaluate(() => window.__skyTest.sky.comets.length)).toBe(1);
		let burned = false;
		for (let f = 0; f < 120 && !burned; f++) {
			await advance(page, FRAME);
			burned = await page.evaluate(() => window.__skyTest.sky.comets[0]?.burning ?? true);
		}
		expect(burned).toBe(true);
		// it burned at the centre, long before its 14 s life ran out
		const k = await page.evaluate(() => window.__skyTest.sky.comets[0]);
		if (k) expect(Math.hypot(k.x, k.y)).toBeLessThan(60);
	});

	test("a comet resting against a body for about two seconds burns up", async ({ page }) => {
		const from = await emptyPoint(page, 720, 480, 600);
		await drag(page, from, { x: from.x + 60, y: from.y });
		// move the mouse off the canvas so the cursor's pull stays out of it
		await page.mouse.move(5, 5);
		// set the comet down once on the outer side of the CV body, moving with it; physics does the rest
		// (its gravity holds it against the surface, where it rattles at the spacing limit)
		await page.evaluate(() => {
			const sky = window.__skyTest.sky;
			const k = sky.comets[0]!;
			const b = sky.bodies.find((x) => x.def.id === "cv")! as unknown as {
				x: number;
				y: number;
				vx: number;
				vy: number;
				size: number;
				minPx: number;
			};
			const wr = Math.max(b.size, b.minPx / sky.view.baseS);
			const r = Math.hypot(b.x, b.y);
			const d = wr + 8 / sky.view.baseS;
			k.x = b.x + (b.x / r) * d;
			k.y = b.y + (b.y / r) * d;
			k.vx = b.vx;
			k.vy = b.vy;
		});
		let t = 0;
		let state = { burning: false, on: "" };
		while (!state.burning && t < 4) {
			await advance(page, FRAME);
			t += FRAME / 1000;
			state = await page.evaluate(() => {
				const k = window.__skyTest.sky.comets[0] as unknown as {
					burning: boolean;
					stuckTo: { def: { id: string } } | null;
				};
				return { burning: k.burning, on: k.stuckTo?.def.id ?? "" };
			});
		}
		expect(state).toEqual({ burning: true, on: "cv" });
		// stuck for 1.8 s, then drained in about 0.2 s more (timeScale is 1 on the landing view)
		expect(t).toBeGreaterThan(1.8);
		expect(t).toBeLessThan(2.5);
	});
});

test.describe("section interactions", () => {
	test.beforeEach(async ({ page }) => {
		await landed(page);
		await page.evaluate(() => {
			location.hash = "pha";
		});
		await waitFor(page, () => document.body.classList.contains("zoomed"));
		await advance(page, 3000);
	});

	test("clicking on the object stays; clicking off it returns to the landing view", async ({ page }) => {
		// object centre on wide screens: (0.2 W, 0.54 H)
		await page.mouse.click(288, 486);
		await advance(page, FRAME);
		expect(await page.evaluate(() => window.__skyTest.sky.mode)).toBe("zoom");
		await page.mouse.click(20, 150);
		await waitFor(page, () => !document.body.classList.contains("zoomed"));
		expect(new URL(page.url()).hash).toBe("#sky");
	});

	test("dragging rotates the object and never exits", async ({ page }) => {
		const before = await page.evaluate(() => (window.__skyTest.sky as unknown as { rotX: number }).rotX);
		await drag(page, { x: 288, y: 486 }, { x: 288, y: 586 });
		const after = await page.evaluate(() => (window.__skyTest.sky as unknown as { rotX: number }).rotX);
		expect(after - before).toBeCloseTo(100 * 0.008, 6);
		expect(await page.evaluate(() => window.__skyTest.sky.mode)).toBe("zoom");
	});

	test("Escape returns to the landing view", async ({ page }) => {
		await page.keyboard.press("Escape");
		await waitFor(page, () => !document.body.classList.contains("zoomed"));
		expect(new URL(page.url()).hash).toBe("#sky");
	});
});

test.describe("phone touch switch", () => {
	const cases = [
		{ name: "desktop", visible: false, opts: { viewport: { width: 1440, height: 900 } } },
		{ name: "narrow desktop window", visible: false, opts: { viewport: { width: 390, height: 844 } } },
		{
			name: "tablet",
			visible: false,
			opts: { viewport: { width: 820, height: 1180 }, isMobile: true, hasTouch: true },
		},
		{
			name: "phone",
			visible: true,
			opts: { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
		},
	];
	for (const c of cases) {
		test(`is ${c.visible ? "shown" : "hidden"} on a ${c.name}`, async ({ browser }) => {
			const context = await browser.newContext(c.opts);
			const page = await context.newPage();
			await page.goto("/");
			const sw = page.locator("#touch-switch");
			if (c.visible) await expect(sw).toBeVisible();
			else await expect(sw).toBeHidden();
			await context.close();
		});
	}

	test("Comet mode on a phone changes the hint text", async ({ browser }) => {
		const context = await browser.newContext(cases[3]!.opts);
		const page = await context.newPage();
		await page.goto("/");
		const hint = page.locator("#hint");
		const pull = await hint.textContent();
		await page.locator('#touch-switch [data-mode="throw"]').tap();
		await expect(page.locator('#touch-switch [data-mode="throw"]')).toHaveAttribute(
			"aria-pressed",
			"true",
		);
		expect(await hint.textContent()).not.toBe(pull);
		await context.close();
	});
});
