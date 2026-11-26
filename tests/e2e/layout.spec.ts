// M1.9 responsive layout: geometric checks across a sweep of real device sizes (docs/DECISIONS.md L1–L9).
// Nothing may overlap or spill: header text stays inside the slip, the slip snaps to grid lines, fixed
// elements never collide, the section panel clears the header, and the section object sits in its band.
import { expect, test, type BrowserContextOptions, type Page } from "@playwright/test";
import { advance, freeze, settleLayout, stillCss, waitFor } from "./support/freeze.ts";

interface Box {
	left: number;
	top: number;
	right: number;
	bottom: number;
}

const touch = { isMobile: true, hasTouch: true };
const SIZES: [number, number, BrowserContextOptions][] = [
	[320, 568, touch],
	[360, 640, touch],
	[375, 667, touch],
	[390, 844, touch],
	[412, 915, touch],
	[430, 932, touch],
	[600, 900, {}],
	[768, 1024, touch],
	[820, 1180, touch],
	[844, 390, touch],
	[915, 412, touch],
	[1024, 768, touch],
	[1024, 1366, touch],
	[1280, 720, {}],
	[1280, 800, {}],
	[1366, 768, {}],
	[1440, 900, {}],
	[1536, 864, {}],
	[1920, 1080, {}],
	[2560, 1440, {}],
];
// Sections with the widest click-off extents (meteors 1.5, satellites 1.8); logbook is also the tallest panel
const SECTIONS = ["wmg", "skylark"];
// Sub-pixel tolerance for layout rounding (px)
const EPS = 0.75;

const overlaps = (a: Box, b: Box) =>
	a.left < b.right - EPS && b.left < a.right - EPS && a.top < b.bottom - EPS && b.top < a.bottom - EPS;
const inside = (a: Box, b: Box) =>
	a.left >= b.left - EPS && a.top >= b.top - EPS && a.right <= b.right + EPS && a.bottom <= b.bottom + EPS;
const fmt = (b: Box) =>
	`[${b.left.toFixed(1)}, ${b.top.toFixed(1)} → ${b.right.toFixed(1)}, ${b.bottom.toFixed(1)}]`;

// Measure everything in one round trip. Text boxes use Ranges, so they are the glyphs, not the block boxes.
async function measure(page: Page) {
	return page.evaluate(() => {
		const box = (r: DOMRect) => ({ left: r.left, top: r.top, right: r.right, bottom: r.bottom });
		const textBox = (el: Element) => {
			const range = document.createRange();
			range.selectNodeContents(el);
			return box(range.getBoundingClientRect());
		};
		const visible = (el: Element | null) =>
			!!el &&
			getComputedStyle(el).display !== "none" &&
			(el as HTMLElement).getBoundingClientRect().width > 0;
		const phone = innerWidth <= 760;
		const hook = (
			window as unknown as { __skyTest: { sky: { view: { grid: { c: number; off: number } } } } }
		).__skyTest;
		const slipEl = phone ? document.getElementById("site-header")! : document.getElementById("slip")!;
		const panel = document.getElementById("panel")!;
		return {
			w: innerWidth,
			h: innerHeight,
			phone,
			scrollWidth: document.documentElement.scrollWidth,
			grid: hook.sky.view.grid,
			slip: box(slipEl.getBoundingClientRect()),
			name: textBox(document.querySelector(".name")!),
			tag: [...document.querySelectorAll(".ident .tag span")].map(textBox),
			nav: [...document.querySelectorAll("#nav > a, .drop > button")]
				.filter(visible)
				.map((e) => box(e.getBoundingClientRect())),
			footer: [...document.querySelectorAll("#site-footer a, #site-footer button")].map((e) =>
				box(e.getBoundingClientRect()),
			),
			footerShown: getComputedStyle(document.getElementById("site-footer")!).opacity !== "0",
			hint: box(document.getElementById("hint")!.getBoundingClientRect()),
			touchSwitch: visible(document.getElementById("touch-switch"))
				? box(document.getElementById("touch-switch")!.getBoundingClientRect())
				: null,
			panel: box(panel.getBoundingClientRect()),
			// the panel's position without its opening transform
			panelTop: panel.offsetTop,
		};
	});
}

for (const [w, h, opts] of SIZES) {
	test.describe(`${w}×${h}${opts.hasTouch ? " touch" : ""}`, () => {
		test.use({ viewport: { width: w, height: h }, ...opts });

		test.beforeEach(async ({ page }) => {
			await freeze(page);
			await page.addInitScript(() => {
				(window as unknown as { __skyTest: object }).__skyTest = {};
			});
			await page.goto("/");
			await stillCss(page);
			await settleLayout(page);
			await advance(page, 4000);
		});

		test("landing: no spill, no overlap, slip on grid lines", async ({ page }) => {
			const m = await measure(page);
			const vp: Box = { left: 0, top: 0, right: m.w, bottom: m.h };
			expect(m.scrollWidth, "horizontal overflow").toBeLessThanOrEqual(m.w);

			// header text stays inside the slip, with room to spare on the right and below
			const pad: Box = {
				left: m.slip.left,
				top: m.slip.top,
				right: m.slip.right - 2,
				bottom: m.slip.bottom - 2,
			};
			for (const t of [m.name, ...m.tag])
				expect(inside(t, pad), `text ${fmt(t)} outside slip ${fmt(m.slip)}`).toBe(true);

			// header text never touches the nav
			for (const n of m.nav) {
				expect(inside(n, vp), `nav ${fmt(n)} off screen`).toBe(true);
				for (const t of [m.name, ...m.tag])
					expect(overlaps(t, n), `text ${fmt(t)} hits nav ${fmt(n)}`).toBe(false);
			}

			// the slip's edges sit on grid lines: left and top at the viewport edge, right and bottom on lines
			const g = m.grid;
			const onLine = (v: number, start: number) =>
				Math.abs((((v - start) / g.c + 0.5) % 1) - 0.5) * g.c;
			expect(m.slip.left).toBeCloseTo(0, 0);
			expect(m.slip.top).toBeCloseTo(0, 0);
			expect(onLine(m.slip.right, 0), "slip right edge off the grid").toBeLessThan(1);
			expect(onLine(m.slip.bottom, g.off), "slip bottom edge off the grid").toBeLessThan(1);
			if (m.phone) expect(m.slip.right).toBeCloseTo(m.w, 0);

			// fixed elements never collide with each other or leave the screen
			const fixed: [string, Box][] = [
				["slip", m.slip],
				...m.footer.map((b, i) => [`footer ${i}`, b] as [string, Box]),
			];
			if (m.touchSwitch) fixed.push(["switch", m.touchSwitch]);
			fixed.push(["hint", m.hint]);
			for (const [name, b] of fixed) expect(inside(b, vp), `${name} ${fmt(b)} off screen`).toBe(true);
			for (let i = 0; i < fixed.length; i++)
				for (let j = i + 1; j < fixed.length; j++) {
					const [na, a] = fixed[i]!;
					const [nb, b] = fixed[j]!;
					if (na.startsWith("footer") && nb.startsWith("footer")) continue;
					expect(overlaps(a, b), `${na} ${fmt(a)} overlaps ${nb} ${fmt(b)}`).toBe(false);
				}
		});

		for (const id of SECTIONS) {
			test(`section ${id}: panel clears the header, object sits in its band`, async ({ page }) => {
				await page.evaluate((i) => {
					location.hash = i;
				}, id);
				await waitFor(page, () => document.body.classList.contains("zoomed"));
				await advance(page, 3000);
				const m = await measure(page);
				const vp: Box = { left: 0, top: 0, right: m.w, bottom: m.h };
				const panel = {
					...m.panel,
					top: m.panelTop,
					bottom: m.panelTop + (m.panel.bottom - m.panel.top),
				};
				expect(inside(panel, vp), `panel ${fmt(panel)} off screen`).toBe(true);
				expect(overlaps(panel, m.slip), `panel ${fmt(panel)} overlaps slip ${fmt(m.slip)}`).toBe(
					false,
				);
				for (const n of m.nav) expect(overlaps(panel, n), `panel overlaps nav ${fmt(n)}`).toBe(false);
				if (m.footerShown)
					for (const f of m.footer)
						expect(overlaps(panel, f), `panel overlaps footer ${fmt(f)}`).toBe(false);

				// the object's click-off circle stays below the slip, above the footer or bottom sheet, and clear of the panel
				const p = await page.evaluate(() =>
					(
						window as unknown as {
							__skyTest: { placement(): { x: number; y: number; r: number; ext: number } };
						}
					).__skyTest.placement(),
				);
				const reach = p.r * p.ext;
				const obj: Box = {
					left: p.x - reach,
					top: p.y - reach,
					right: p.x + reach,
					bottom: p.y + reach,
				};
				expect(obj.top, `object ${fmt(obj)} under the slip ${fmt(m.slip)}`).toBeGreaterThanOrEqual(
					m.slip.bottom - EPS,
				);
				if (m.phone)
					expect(obj.bottom, `object ${fmt(obj)} under the sheet`).toBeLessThanOrEqual(
						panel.top + EPS,
					);
				else
					expect(obj.right, `object ${fmt(obj)} under the panel`).toBeLessThanOrEqual(
						panel.left + EPS,
					);
				if (m.footerShown)
					for (const f of m.footer)
						expect(overlaps(obj, f), `object overlaps footer ${fmt(f)}`).toBe(false);
				expect(p.r, "object too small to read").toBeGreaterThan(30);
			});
		}
	});
}

test("choosing a Research item closes the menu even while the pointer is still over it", async ({ page }) => {
	await page.setViewportSize({ width: 1440, height: 900 });
	await page.goto("/");
	await page.locator("#research-button").hover();
	const menu = page.locator("#research-menu");
	await expect(menu).toBeVisible();
	await menu.locator("a").first().click();
	await expect(menu).toBeHidden();
	// leaving and coming back opens it again
	await page.mouse.move(10, 500);
	await page.locator("#research-button").hover();
	await expect(menu).toBeVisible();
});
