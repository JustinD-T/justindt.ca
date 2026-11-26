// M3.6 internal link check: crawl the built site from / and fail on any internal page, link, or asset that
// does not load, or any page with a repeated id (M4.3). External links are only reported by `npm run tba` (warnings), so a slow third-party site
// never breaks the build.
import { expect, test } from "@playwright/test";

test("no internal link or asset 404s", async ({ page, baseURL }) => {
	const origin = new URL(String(baseURL)).origin;
	const failures: string[] = [];
	page.on("response", (r) => {
		if (r.url().startsWith(origin) && r.status() >= 400) failures.push(`${r.status()} ${r.url()}`);
	});
	page.on("requestfailed", (r) => {
		if (r.url().startsWith(origin)) failures.push(`failed ${r.url()}`);
	});

	const seen = new Set<string>();
	const queue = ["/"];
	while (queue.length) {
		const path = queue.shift()!;
		if (seen.has(path)) continue;
		seen.add(path);
		const res = await page.goto(path);
		expect(res?.status(), path).toBeLessThan(400);
		await page.evaluate(() => document.fonts.ready);
		// ids are link targets (/logbook#<id>, #pdf), so a logbook entry id must never repeat an element id
		const dupes = await page.evaluate(() => {
			const ids = [...document.querySelectorAll("[id]")].map((el) => el.id);
			return ids.filter((id, i) => ids.indexOf(id) !== i);
		});
		expect(dupes, `duplicate ids on ${path}`).toEqual([]);
		const refs = await page.evaluate(() =>
			[...document.querySelectorAll<HTMLElement>("a[href], link[href], script[src], img[src]")].map(
				(el) => el.getAttribute("href") ?? el.getAttribute("src") ?? "",
			),
		);
		for (const ref of refs) {
			const url = new URL(ref, page.url());
			if (url.origin !== origin || !url.pathname) continue;
			const p = url.pathname;
			// pages are crawled; other files are fetched directly
			if (/\.(html?)$/.test(p) || !/\.[a-z0-9]+$/i.test(p)) queue.push(p);
			else {
				const r = await page.request.get(url.href);
				if (r.status() >= 400) failures.push(`${r.status()} ${url.href} (from ${path})`);
			}
		}
	}
	expect(failures).toEqual([]);
	expect(seen.size).toBeGreaterThan(0);
});
