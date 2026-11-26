// M4.5 no-JavaScript check: with script off, every page is readable (header shown, panel text all reachable and
// never covered, the page scrolls) and navigable (nav, Research menu, Back, logbook and #pdf fragments).
import { expect, test, type Page } from "@playwright/test";
import { LOG_ENTRIES, VIEW_URL } from "./support/routes.ts";

const PAGES = [...new Set(Object.values(VIEW_URL).map((u) => u.split("#")[0]!))];
const SIZES = [
	{ name: "desktop", viewport: { width: 1440, height: 900 } },
	{ name: "tablet", viewport: { width: 1024, height: 768 } },
	{ name: "phone", viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true },
];

// Is the element's centre visible and on top (not covered by the header or anything else)?
const onTop = (page: Page, selector: string) =>
	page
		.locator(selector)
		.first()
		.evaluate((el) => {
			el.scrollIntoView({ block: "center" });
			const r = el.getBoundingClientRect();
			const hit = document.elementFromPoint(r.left + Math.min(r.width / 2, 20), r.top + r.height / 2);
			return !!hit && (el === hit || el.contains(hit));
		});

for (const size of SIZES) {
	test.describe(`no JavaScript, ${size.name}`, () => {
		test.use({ javaScriptEnabled: false, ...size });

		for (const path of PAGES) {
			test(`${path} is readable`, async ({ page }) => {
				const res = await page.goto(path);
				expect(res?.status()).toBeLessThan(400);
				expect(await page.evaluate(() => document.documentElement.classList.contains("js"))).toBe(
					false,
				);
				// header text is shown, not left at the fade-in's opacity 0
				for (const sel of ["#slip .name", "#slip .tag", "#nav .t-about"]) {
					await expect(page.locator(sel)).toBeVisible();
					expect(await page.locator(sel).evaluate((el) => getComputedStyle(el).opacity)).toBe("1");
				}
				// controls that need script are hidden
				await expect(page.locator("#touch-switch")).toBeHidden();
				await expect(page.locator("#site-footer button.theme")).toBeHidden();
				if (path === "/") {
					await expect(page.locator("#panel")).toBeHidden();
					return;
				}
				// the whole article can be reached and read: the title, and its last line at the bottom
				await expect(page.locator("#panel h2")).toBeVisible();
				expect(await onTop(page, "#panel h2"), "title covered").toBe(true);
				expect(await onTop(page, "#panel .back"), "Back link covered").toBe(true);
				// the end of each column: the figure caption, the last note, the last logbook entry
				for (const sel of [".main figcaption", ".notes > :last-child", ".entry:last-child p"]) {
					if ((await page.locator("#panel " + sel).count()) === 0) continue;
					expect(await onTop(page, "#panel " + sel), `${sel} covered or clipped`).toBe(true);
				}
				expect(await page.evaluate(() => getComputedStyle(document.body).overflow)).not.toBe(
					"hidden",
				);
			});
		}

		test("every page is reachable from the landing page by its links", async ({ page }) => {
			await page.goto("/");
			const hrefs = await page.evaluate(() =>
				[...document.querySelectorAll<HTMLAnchorElement>("#site-header a[href]")].map(
					(a) => new URL(a.href).pathname,
				),
			);
			for (const p of PAGES) expect(hrefs, `no link to ${p}`).toContain(p);
			// the Research menu opens with no script (hover, or focus from a tap)
			await page.locator("#research-button").click();
			await expect(page.locator("#research-menu a").first()).toBeVisible();
			await page.locator("#research-menu a").first().click();
			await page.waitForURL("**/research/**");
			await expect(page.locator("#panel h2")).toBeVisible();
			// Logbook is in the nav at every size, then Back returns to the landing page
			await page.locator("#nav .t-log").click();
			await page.waitForURL("**/logbook");
			await page.locator("#panel .back").click();
			await page.waitForURL((u) => u.pathname === "/");
		});
	});
}

test.describe("no JavaScript, fragments", () => {
	test.use({ javaScriptEnabled: false, viewport: { width: 1280, height: 600 } });

	test("/logbook#<id> scrolls to the entry and underlines it", async ({ page }) => {
		const id = LOG_ENTRIES[LOG_ENTRIES.length - 1]!.id;
		await page.goto(`/logbook#${id}`);
		await expect(page.locator(`#${id} .run`)).toBeInViewport();
		expect(
			await page.locator(`#${id} .run`).evaluate((el) => getComputedStyle(el).textDecorationLine),
		).toBe("underline");
		expect(
			await page
				.locator(`#${LOG_ENTRIES[0]!.id} .run`)
				.evaluate((el) => getComputedStyle(el).textDecorationLine),
		).toBe("none");
	});

	test("the CV lede's link jumps to the PDF sentence", async ({ page }) => {
		await page.goto("/cv");
		await page.locator("#panel a[data-jump]").click();
		await page.waitForURL("**/cv#pdf");
		await expect(page.locator("#pdf")).toBeInViewport();
	});
});
