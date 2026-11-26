// Test-only hook, injected into both the prototype and the port before any page script runs:
// - performance.now and requestAnimationFrame are driven by a manual clock (window.__advance(ms))
// - Math.random is a seeded generator (mulberry32)
// The same seed and the same sequence of __advance calls therefore produce the same frames in both builds,
// as long as both consume random numbers in the same order (verified by tests/unit/objects.test.ts).
import type { Page } from "@playwright/test";

declare global {
	interface Window {
		__advance(ms: number, stepMs?: number): void;
	}
}

function install(seed: number): void {
	let now = 0;
	let queue: FrameRequestCallback[] = [];
	performance.now = () => now;
	window.requestAnimationFrame = (cb) => {
		queue.push(cb);
		return queue.length;
	};
	window.cancelAnimationFrame = () => {};
	let a = seed >>> 0;
	Math.random = () => {
		a = (a + 0x6d2b79f5) >>> 0;
		let t = a;
		t = Math.imul(t ^ (t >>> 15), t | 1);
		t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
		return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
	};
	window.__advance = (ms, stepMs = 1000 / 60) => {
		const end = now + ms;
		while (now < end - 1e-6) {
			now += stepMs;
			const cbs = queue;
			queue = [];
			for (const cb of cbs) cb(now);
		}
	};
}

export async function freeze(page: Page, seed = 20261126): Promise<void> {
	await page.addInitScript(install, seed);
}

// waitForFunction polls with requestAnimationFrame by default, which the frozen clock replaces;
// poll on a timer instead, or the condition is checked once and the wait can hang
export async function waitFor(page: Page, fn: () => boolean): Promise<void> {
	await page.waitForFunction(fn, undefined, { polling: 20 });
}

// Disable CSS transitions and animations so DOM fades are settled when screenshots are taken
export async function stillCss(page: Page): Promise<void> {
	await page.addStyleTag({
		content:
			"*,*::before,*::after{transition:none!important;animation:none!important;caret-color:transparent!important}",
	});
}

// Wait for fonts and the ready class, then re-run layout in both builds with the fonts in place
export async function settleLayout(page: Page): Promise<void> {
	await waitFor(page, () => document.body.classList.contains("ready"));
	await page.evaluate(async () => {
		await document.fonts.ready;
		window.dispatchEvent(new Event("resize"));
	});
}

export async function advance(page: Page, ms: number): Promise<void> {
	await page.evaluate((m) => window.__advance(m), ms);
}
