// M2.4 theme: dark by default, toggle persisted under orbit-theme, no flash of the wrong mode, and safe when
// storage is blocked.
import { expect, test, type Page } from "@playwright/test";

const DARK_BG = "rgb(44, 19, 32)";
const LIGHT_BG = "rgb(167, 173, 198)";
const bodyBg = (page: Page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

// Record the root class at the moment <body> is inserted, i.e. before anything in it can be painted
async function recordClassAtBody(page: Page): Promise<void> {
	await page.addInitScript(() => {
		const w = window as unknown as { __classAtBody?: string };
		new MutationObserver((_, obs) => {
			if (document.body) {
				// the mode classes only (html also carries "js", set by the same head script)
				w.__classAtBody = [...document.documentElement.classList]
					.filter((c) => c.startsWith("mode-"))
					.join(" ");
				obs.disconnect();
			}
		}).observe(document, { childList: true, subtree: true });
	});
}

test("dark is the default for a first visit", async ({ page }) => {
	await recordClassAtBody(page);
	await page.goto("/");
	expect(await page.evaluate(() => (window as unknown as { __classAtBody: string }).__classAtBody)).toBe(
		"mode-dark",
	);
	expect(await bodyBg(page)).toBe(DARK_BG);
	await expect(page.locator("#theme-button")).toHaveText("Light mode", { useInnerText: true });
});

test("the toggle switches modes, persists, and applies before first paint on the next visit", async ({
	page,
}) => {
	await page.addInitScript(() => {
		(window as unknown as { __skyTest: object }).__skyTest = {};
	});
	await page.goto("/");
	await page.locator("#theme-button").click();
	await expect(page.locator("html")).toHaveClass(/(^| )mode-light( |$)/);
	await expect(page.locator("#theme-button")).toHaveText("Dark mode", { useInnerText: true });
	expect(await bodyBg(page)).toBe(LIGHT_BG);
	expect(await page.evaluate(() => localStorage.getItem("orbit-theme"))).toBe("light");
	// the canvas re-read its palette
	expect(
		await page.evaluate(
			() =>
				(window as unknown as { __skyTest: { sky: { paint: { light: boolean } } } }).__skyTest.sky
					.paint.light,
		),
	).toBe(true);

	await recordClassAtBody(page);
	await page.reload();
	expect(await page.evaluate(() => (window as unknown as { __classAtBody: string }).__classAtBody)).toBe(
		"mode-light",
	);
	await expect(page.locator("#theme-button")).toHaveText("Dark mode", { useInnerText: true });

	await page.locator("#theme-button").click();
	await expect(page.locator("html")).toHaveClass(/(^| )mode-dark( |$)/);
	expect(await page.evaluate(() => localStorage.getItem("orbit-theme"))).toBe("dark");
	expect(await bodyBg(page)).toBe(DARK_BG);
});

test("blocked storage falls back to dark and the toggle still works for the visit", async ({ page }) => {
	const errors: string[] = [];
	page.on("pageerror", (e) => errors.push(e.message));
	await page.addInitScript(() => {
		Storage.prototype.getItem = () => {
			throw new Error("blocked");
		};
		Storage.prototype.setItem = () => {
			throw new Error("blocked");
		};
	});
	await page.goto("/");
	await expect(page.locator("html")).toHaveClass(/(^| )mode-dark( |$)/);
	await page.locator("#theme-button").click();
	await expect(page.locator("html")).toHaveClass(/(^| )mode-light( |$)/);
	expect(errors).toEqual([]);
});
