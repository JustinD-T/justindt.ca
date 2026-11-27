// M5.5 performance: the frame loop never reads layout, and a frame's script time stays under 8 ms at
// 1440×900 on the landing view (pointer moving, a comet in flight) and in every section animation, in both
// themes. Runs on the real clock. An init script times each requestAnimationFrame callback and counts layout
// reads (getBoundingClientRect, getComputedStyle, offset*/client*/scroll* sizes, innerWidth/innerHeight) made
// while one is running.
import { expect, test, type Page } from "@playwright/test";
import { openView } from "./support/routes.ts";

// Budget for one frame's script time, as a 95th percentile (ms)
const FRAME_BUDGET_MS = 8;
// How long each view is sampled (ms)
const SAMPLE_MS = 2500;
const SECTIONS = ["about", "wmg", "submm", "delft", "pha", "cv", "skylark"];

interface Probe {
	durations: number[];
	reads: string[];
}
type W = { __probe: Probe };

function install(): void {
	const probe: Probe = { durations: [], reads: [] };
	(window as unknown as W).__probe = probe;
	let inFrame = false;
	const raf = window.requestAnimationFrame.bind(window);
	window.requestAnimationFrame = (cb) =>
		raf((t) => {
			inFrame = true;
			const start = performance.now();
			try {
				cb(t);
			} finally {
				probe.durations.push(performance.now() - start);
				inFrame = false;
			}
		});
	const note = (name: string) => {
		if (inFrame) probe.reads.push(name);
	};
	const wrapMethod = (proto: object, name: string) => {
		const orig = (proto as Record<string, (...a: unknown[]) => unknown>)[name]!;
		(proto as Record<string, unknown>)[name] = function (this: unknown, ...args: unknown[]) {
			note(name);
			return orig.apply(this, args);
		};
	};
	const wrapGetter = (proto: object, name: string) => {
		const d = Object.getOwnPropertyDescriptor(proto, name);
		if (!d?.get) return;
		const get = d.get;
		Object.defineProperty(proto, name, {
			...d,
			get(this: unknown) {
				note(name);
				return get.call(this);
			},
		});
	};
	wrapMethod(Element.prototype, "getBoundingClientRect");
	wrapMethod(Element.prototype, "getClientRects");
	wrapMethod(window, "getComputedStyle");
	for (const n of ["offsetTop", "offsetLeft", "offsetWidth", "offsetHeight"])
		wrapGetter(HTMLElement.prototype, n);
	for (const n of ["clientWidth", "clientHeight", "scrollTop", "scrollLeft", "scrollWidth", "scrollHeight"])
		wrapGetter(Element.prototype, n);
	for (const n of ["innerWidth", "innerHeight"]) {
		const d = Object.getOwnPropertyDescriptor(window, n);
		if (d?.get) wrapGetter(window, n);
	}
}

const take = (page: Page) =>
	page.evaluate(() => {
		const p = (window as unknown as W).__probe;
		const out = { durations: p.durations.slice(), reads: p.reads.slice() };
		p.durations.length = 0;
		p.reads.length = 0;
		return out;
	});

function stats(d: number[]): { mean: number; p95: number; max: number; n: number } {
	const s = [...d].sort((a, b) => a - b);
	const mean = s.reduce((a, b) => a + b, 0) / Math.max(1, s.length);
	return { mean, p95: s[Math.floor(s.length * 0.95)] ?? 0, max: s[s.length - 1] ?? 0, n: s.length };
}

// one at a time, so the two themes do not compete for the CPU either
test.describe.configure({ mode: "serial" });

for (const theme of ["dark", "light"]) {
	test(`frames stay under ${FRAME_BUDGET_MS} ms and never read layout (${theme})`, async ({ page }) => {
		test.setTimeout(90_000);
		await page.setViewportSize({ width: 1440, height: 900 });
		await page.addInitScript(install);
		if (theme === "light") await page.addInitScript(() => localStorage.setItem("orbit-theme", "light"));
		await page.goto("/");
		// let the entry glide finish, then sample the landing view with the pointer moving and a comet thrown
		await page.waitForTimeout(3000);
		await take(page);
		const report: string[] = [];
		const check = async (name: string) => {
			const r = await take(page);
			const s = stats(r.durations);
			report.push(
				`${name}: mean ${s.mean.toFixed(2)} ms, p95 ${s.p95.toFixed(2)} ms, max ${s.max.toFixed(2)} ms (${s.n} frames)`,
			);
			expect([...new Set(r.reads)], `layout read inside a frame on ${name}`).toEqual([]);
			expect(s.n, `${name}: too few frames to judge`).toBeGreaterThan(30);
			expect(s.p95, `${name}: p95 frame time`).toBeLessThan(FRAME_BUDGET_MS);
		};
		await page.mouse.move(300, 300);
		await page.mouse.down();
		await page.mouse.move(500, 250, { steps: 10 });
		await page.mouse.up();
		const t0 = Date.now();
		while (Date.now() - t0 < SAMPLE_MS) {
			const a = (Date.now() - t0) / 400;
			await page.mouse.move(720 + 300 * Math.cos(a), 450 + 200 * Math.sin(a));
			await page.waitForTimeout(50);
		}
		await check("landing");
		for (const id of SECTIONS) {
			await openView(page, id);
			await take(page);
			await page.waitForTimeout(SAMPLE_MS);
			await check(id);
		}
		test.info().annotations.push({ type: "frame times", description: report.join("\n") });
		console.log(`[perf ${theme}]\n  ${report.join("\n  ")}`);
	});
}
