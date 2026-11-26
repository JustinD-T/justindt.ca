// M1.7 visual parity: the port must render the same frames as reference/orbit-prototype.html.
// Both builds get the same seeded randomness and manual clock (support/freeze.ts), the same fonts, and the
// same sequence of frames; then screenshots are compared pixel by pixel.
import { mkdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Browser, type BrowserContextOptions, type Page } from "@playwright/test";
import pixelmatch from "pixelmatch";
import { PNG } from "pngjs";
import { advance, freeze, settleLayout, stillCss, waitFor } from "./support/freeze.ts";
import { PROTOTYPE_URL, routePrototypeFonts } from "./support/prototype.ts";
import { openView } from "./support/routes.ts";

const OUT = "test-results/parity";
// Largest share of pixels allowed to differ (anti-aliasing noise only)
const MAX_DIFF_RATIO = 0.002;
// Landing frames before the screenshot (s of simulated time): after the entry glide, with the idle hint shown
const LANDING_MS = 8000;
// Frames after opening a section, so the zoom has settled
const SECTION_MS = 3000;

const VIEWPORTS: { name: string; phone: boolean; options: BrowserContextOptions }[] = [
	{ name: "1440x900", phone: false, options: { viewport: { width: 1440, height: 900 } } },
	{ name: "1280x800", phone: false, options: { viewport: { width: 1280, height: 800 } } },
	// The 390×844 phone cases were retired in M1.9: phones use the full-width header band (docs/DECISIONS.md L1),
	// which changes the landing scale by design. tests/e2e/layout.spec.ts checks phone layouts instead.
];
const THEMES = ["dark", "light"] as const;
// Landing view, then each body's section (log bodies: Skylark has satellites, CFS the plain sphere)
const VIEWS = ["landing", "about", "wmg", "submm", "delft", "pha", "cv", "skylark", "cfs"];

async function capture(
	browser: Browser,
	options: BrowserContextOptions,
	build: "prototype" | "port",
	theme: string,
	view: string,
	maskPanel: boolean,
): Promise<Buffer> {
	const context = await browser.newContext({
		...options,
		deviceScaleFactor: 1,
		reducedMotion: "no-preference",
	});
	const page: Page = await context.newPage();
	await freeze(page);
	if (theme === "light") await page.addInitScript(() => localStorage.setItem("orbit-theme", "light"));
	if (build === "prototype") await routePrototypeFonts(page);
	await page.goto(build === "prototype" ? PROTOTYPE_URL : "/");
	await stillCss(page);
	await settleLayout(page);
	await advance(page, LANDING_MS);
	if (view !== "landing") {
		// the prototype opens a section with its #hash; the port with its real URL, in place (router.ts)
		if (build === "prototype") {
			await page.evaluate((id) => {
				location.hash = id;
			}, view);
			await waitFor(page, () => document.body.classList.contains("zoomed"));
		} else await openView(page, view);
		await advance(page, SECTION_MS);
	}
	const shot = await page.screenshot({ mask: maskPanel ? [page.locator("#panel")] : [] });
	await context.close();
	return shot;
}

test.describe.configure({ mode: "parallel" });

for (const vp of VIEWPORTS) {
	for (const theme of THEMES) {
		for (const view of VIEWS) {
			const name = `${vp.name}-${theme}-${view}`;
			test(`parity ${name}`, async ({ browser }) => {
				// Since M3 the panel text comes from content/, which the owner edits, so section panels are masked:
				// the canvas, header and footer are still compared pixel for pixel. Panel layout is covered by
				// layout.spec.ts and its words by text-coverage.spec.ts.
				const mask = view !== "landing";
				const a = PNG.sync.read(await capture(browser, vp.options, "prototype", theme, view, mask));
				const b = PNG.sync.read(await capture(browser, vp.options, "port", theme, view, mask));
				expect([b.width, b.height]).toEqual([a.width, a.height]);
				const diff = new PNG({ width: a.width, height: a.height });
				const n = pixelmatch(a.data, b.data, diff.data, a.width, a.height, { threshold: 0.1 });
				const dir = join(OUT, name);
				mkdirSync(dir, { recursive: true });
				writeFileSync(join(dir, "prototype.png"), PNG.sync.write(a));
				writeFileSync(join(dir, "port.png"), PNG.sync.write(b));
				writeFileSync(join(dir, "diff.png"), PNG.sync.write(diff));
				const ratio = n / (a.width * a.height);
				test.info().annotations.push({
					type: "diff",
					description: `${n} px (${(ratio * 100).toFixed(3)}%)`,
				});
				expect(ratio, `${name}: ${n} pixels differ; see ${dir}`).toBeLessThanOrEqual(MAX_DIFF_RATIO);
			});
		}
	}
}
