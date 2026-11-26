// M4.2 routing: every URL loads directly (section URLs already zoomed in, with no entry glide), internal links
// navigate in place with the History API, and Back and Forward play the transitions in reverse.
import { expect, test, type Page } from "@playwright/test";
import { advance, freeze, settleLayout, stillCss, waitFor } from "./support/freeze.ts";
import { navigate, openView, VIEW_URL } from "./support/routes.ts";

interface RouterHook {
	sky: {
		mode: string;
		zoomT: number;
		sel: { def: { id: string } } | null;
		animation: string;
		bodies: { def: { id: string; orbitRadius: number }; x: number; y: number; delay: number }[];
	};
}
// The test hook and a marker that survives only while the document is not reloaded
type W = { __skyTest: RouterHook; __samePage?: boolean };

const sky = (page: Page) =>
	page.evaluate(() => {
		const s = (window as unknown as W).__skyTest.sky;
		return {
			mode: s.mode,
			zoomT: s.zoomT,
			sel: s.sel?.def.id ?? null,
			animation: s.animation,
			// how far each orbiting body is from its home orbit (world units)
			offOrbit: Math.max(
				...s.bodies
					.filter((b) => b.def.orbitRadius > 0)
					.map((b) => Math.abs(Math.hypot(b.x, b.y) - b.def.orbitRadius)),
			),
		};
	});

const view = (page: Page) =>
	page.evaluate(() => ({
		path: location.pathname,
		zoomed: document.body.classList.contains("zoomed"),
		open: document.getElementById("panel")!.classList.contains("open"),
		article: document.querySelector("#panel > article")?.getAttribute("data-view") ?? null,
		title: document.title,
	}));

async function boot(page: Page, url: string): Promise<void> {
	await freeze(page);
	await page.addInitScript(() => {
		(window as unknown as { __skyTest: object }).__skyTest = {};
	});
	const res = await page.goto(url);
	expect(res?.status(), url).toBeLessThan(400);
}

// The article each section page shows: its body id, or "logbook"
const ARTICLE: Record<string, string> = {};
for (const [name, url] of Object.entries(VIEW_URL))
	if (name !== "landing") ARTICLE[url.split("#")[0]!] = url.startsWith("/logbook") ? "logbook" : name;

test.describe("direct loads", () => {
	for (const [path, article] of Object.entries(ARTICLE)) {
		test(`${path} boots zoomed in, with the panel open and no glide or fade`, async ({ page }) => {
			await boot(page, path);
			await waitFor(page, () => !!(window as unknown as W).__skyTest.sky);
			// before a single frame: already zoomed and ready (no slip or nav fade), panel open
			const v = await view(page);
			expect(v).toMatchObject({ path, zoomed: true, open: true, article });
			expect(await page.evaluate(() => document.body.classList.contains("ready"))).toBe(true);
			const s = await sky(page);
			expect(s.mode).toBe("zoom");
			expect(s.zoomT).toBe(1);
			// no entry glide: every body starts on its orbit
			expect(s.offOrbit).toBeLessThan(1);
			expect(
				await page.evaluate(() =>
					(window as unknown as W).__skyTest.sky.bodies.every((b) => b.delay === 0),
				),
			).toBe(true);
		});
	}

	test("/ boots on the landing view with the entry glide", async ({ page }) => {
		await boot(page, "/");
		await waitFor(page, () => !!(window as unknown as W).__skyTest.sky);
		expect(await view(page)).toMatchObject({ zoomed: false, open: false, article: null });
		const s = await sky(page);
		expect(s.mode).toBe("land");
		// bodies start far outside their orbits and glide in
		expect(s.offOrbit).toBeGreaterThan(500);
	});
});

test.describe("in-place navigation", () => {
	test.beforeEach(async ({ page }) => {
		await boot(page, "/");
		await stillCss(page);
		await settleLayout(page);
		await advance(page, 4000);
		await page.evaluate(() => ((window as unknown as W).__samePage = true));
	});

	test("nav links, the Research menu and the name change the URL and panel without a reload", async ({
		page,
	}) => {
		await page.locator("#nav .t-about").click();
		await waitFor(page, () => !!document.querySelector('#panel.open > article[data-view="about"]'));
		expect(await view(page)).toMatchObject({ path: VIEW_URL.about, zoomed: true });
		expect((await sky(page)).sel).toBe("about");
		const aboutTitle = (await view(page)).title;

		await page.locator("#research-button").click();
		await page.locator("#research-menu a").first().click();
		await waitFor(page, () => location.pathname.startsWith("/research/"));
		await waitFor(page, () => !!document.querySelector("#panel.open > article:not([data-view=about])"));
		const research = await view(page);
		expect(research.title).not.toBe(aboutTitle);
		await expect(page.locator("#panel > article")).toHaveCount(1);

		await page.locator("#nav .t-cv").click();
		await waitFor(page, () => !!document.querySelector('#panel.open > article[data-view="cv"]'));
		expect((await view(page)).path).toBe(VIEW_URL.cv);

		await page.locator("#slip .name").click();
		await waitFor(page, () => !document.body.classList.contains("zoomed"));
		expect(await view(page)).toMatchObject({ path: "/", open: false });
		expect((await sky(page)).mode).toBe("land");
		// still the same document: nothing reloaded
		expect(await page.evaluate(() => (window as unknown as W).__samePage)).toBe(true);
	});

	test("the zoom eases in place rather than jumping", async ({ page }) => {
		await openView(page, "about");
		await advance(page, 100);
		const t = (await sky(page)).zoomT;
		expect(t).toBeGreaterThan(0);
		expect(t).toBeLessThan(1);
	});

	test("Back and Forward play the transitions in reverse", async ({ page }) => {
		await openView(page, "about");
		await advance(page, 3000);
		await openView(page, "cv");
		await advance(page, 3000);

		await page.goBack();
		await waitFor(page, () => !!document.querySelector('#panel.open > article[data-view="about"]'));
		expect((await view(page)).path).toBe(VIEW_URL.about);
		expect((await sky(page)).sel).toBe("about");

		await page.goBack();
		await waitFor(page, () => !document.body.classList.contains("zoomed"));
		expect((await view(page)).path).toBe("/");
		// zooming back out eases from the section view
		await advance(page, 100);
		const out = await sky(page);
		expect(out.mode).toBe("land");
		expect(out.zoomT).toBeGreaterThan(0);
		expect(out.zoomT).toBeLessThan(1);

		await page.goForward();
		await waitFor(page, () => !!document.querySelector('#panel.open > article[data-view="about"]'));
		expect((await sky(page)).mode).toBe("zoom");
		expect(await page.evaluate(() => (window as unknown as W).__samePage)).toBe(true);
	});

	test("a page that fails to fetch falls back to a normal page load", async ({ page }) => {
		await page.route("**/cv", (r) => (r.request().resourceType() === "fetch" ? r.abort() : r.continue()));
		// a fresh router (no prefetched copy) has to fetch /cv
		await page.reload();
		await settleLayout(page);
		await page.evaluate(() => ((window as unknown as W).__samePage = true));
		await navigate(page, VIEW_URL.cv!);
		await page.waitForURL("**/cv");
		await waitFor(page, () => !!document.querySelector('#panel.open > article[data-view="cv"]'));
		expect(await page.evaluate(() => (window as unknown as W).__samePage)).toBeUndefined();
	});
});

test("from a directly loaded section, Back to the landing view needs no glide", async ({ page }) => {
	await boot(page, VIEW_URL.about!);
	await stillCss(page);
	await page.locator("#panel .back").click();
	await waitFor(page, () => !document.body.classList.contains("zoomed"));
	expect((await view(page)).path).toBe("/");
	await advance(page, 3000);
	expect((await sky(page)).offOrbit).toBeLessThan(60);
});
