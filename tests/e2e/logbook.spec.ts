// M4.3 logbook links: /logbook#<id> underlines that entry and scrolls it into view, log bodies link there,
// and /logbook alone zooms the Skylark body with its satellites and underlines nothing (owner ruling).
import { expect, test, type Page } from "@playwright/test";
import { advance, freeze, settleLayout, stillCss, waitFor } from "./support/freeze.ts";
import { LOG_ENTRIES, navigate, VIEW_URL } from "./support/routes.ts";

interface LogHook {
	sky: { sel: { def: { id: string } } | null; animation: string };
	bodyScreen(id: string): { x: number; y: number; r: number } | null;
}
type W = { __skyTest: LogHook };

// Short enough that the later entries start below the panel's fold
const VIEWPORT = { width: 1280, height: 600 };
// The default log body and an entry without a body of its own (both from content/logbook.md)
const DEFAULT_BODY = LOG_ENTRIES.find((e) => e.body)!.body!;
const NO_BODY = LOG_ENTRIES.find((e) => !e.body)!.id;
const LAST_WITH_BODY = [...LOG_ENTRIES].reverse().find((e) => e.body)!;

async function boot(page: Page, url: string): Promise<void> {
	await page.setViewportSize(VIEWPORT);
	await freeze(page);
	await page.addInitScript(() => {
		(window as unknown as { __skyTest: object }).__skyTest = {};
	});
	await page.goto(url);
	await waitFor(page, () => !!(window as unknown as W).__skyTest.sky);
}

const state = (page: Page) =>
	page.evaluate(() => {
		const s = (window as unknown as W).__skyTest.sky;
		return {
			sel: s.sel?.def.id ?? null,
			animation: s.animation,
			hits: [...document.querySelectorAll("#panel .entry.hit")].map((el) => el.id),
		};
	});

test("/logbook zooms the default log body with its own animation and underlines no entry", async ({
	page,
}) => {
	await boot(page, "/logbook");
	expect(await state(page)).toEqual({ sel: DEFAULT_BODY, animation: "satellites", hits: [] });
});

test("/logbook#<id> underlines that entry and scrolls it into view", async ({ page }) => {
	await boot(page, `/logbook#${LAST_WITH_BODY.id}`);
	expect(await state(page)).toEqual({
		sel: LAST_WITH_BODY.body,
		animation: "sphere",
		hits: [LAST_WITH_BODY.id],
	});
	await expect(page.locator(`#${LAST_WITH_BODY.id} .run`)).toBeInViewport();
	// it starts in place, not scrolled to the top
	expect(await page.locator("#panel").evaluate((el) => el.scrollTop)).toBeGreaterThan(0);
});

test("an entry without a body zooms the default log body with the plain sphere", async ({ page }) => {
	await boot(page, `/logbook#${NO_BODY}`);
	expect(await state(page)).toEqual({ sel: DEFAULT_BODY, animation: "sphere", hits: [NO_BODY] });
	await expect(page.locator(`#${NO_BODY} .run`)).toBeInViewport();
});

test("clicking a log body opens /logbook#<id>, and moving between entries works in place", async ({
	page,
}) => {
	await boot(page, "/");
	await stillCss(page);
	await settleLayout(page);
	await advance(page, 6000);
	const id = LAST_WITH_BODY.body!;
	const s = await page.evaluate((i) => (window as unknown as W).__skyTest.bodyScreen(i)!, id);
	await page.mouse.click(s.x, s.y);
	await waitFor(page, () => !!document.querySelector("#panel.open .entry.hit"));
	expect(new URL(page.url()).pathname + new URL(page.url()).hash).toBe(VIEW_URL[id]);
	expect((await state(page)).hits).toEqual([LAST_WITH_BODY.id]);
	// the panel scrolls the entry into view after it opens
	await expect(page.locator(`#${LAST_WITH_BODY.id} .run`)).toBeInViewport();

	// another entry on the same page: new body, new underline, no reload
	await page.evaluate(() => ((window as unknown as { __same: boolean }).__same = true));
	await navigate(page, `/logbook#${DEFAULT_BODY}`);
	await waitFor(
		page,
		() => !!document.querySelector("#panel .entry.hit:first-child, #panel h2 + .entry.hit"),
	);
	expect(await state(page)).toEqual({ sel: DEFAULT_BODY, animation: "satellites", hits: [DEFAULT_BODY] });

	await page.goBack();
	await waitFor(page, () => location.hash !== "" && !document.querySelector("#panel h2 + .entry.hit"));
	expect((await state(page)).hits).toEqual([LAST_WITH_BODY.id]);
	expect(await page.evaluate(() => (window as unknown as { __same?: boolean }).__same)).toBe(true);
});
