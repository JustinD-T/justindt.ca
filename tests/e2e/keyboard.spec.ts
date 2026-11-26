// M5.3 keyboard and focus: a sensible Tab order, a visible focus ring on every control, the Research dropdown
// worked by keyboard, Escape behaviour, focus moved to the new section's heading after in-place navigation,
// and a closed panel kept out of the Tab order.
import { expect, test, type Page } from "@playwright/test";
import { waitFor } from "./support/freeze.ts";
import { openView, VIEW_URL } from "./support/routes.ts";

// A short description of the focused element: its text, or its id
const focused = (page: Page) =>
	page.evaluate(() => {
		const el = document.activeElement as HTMLElement | null;
		if (!el || el === document.body) return "body";
		return `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""}:${(el.innerText || "").trim().split("\n")[0]}`;
	});

// Tab through the page from the start and list what receives focus
async function tabOrder(page: Page, max = 40): Promise<string[]> {
	await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
	const seen: string[] = [];
	for (let i = 0; i < max; i++) {
		await page.keyboard.press("Tab");
		const f = await focused(page);
		if (seen.includes(f) || f === "body") break;
		seen.push(f);
	}
	return seen;
}

test("Tab goes through the name, the nav, then the footer; closed-menu items are skipped", async ({
	page,
}) => {
	await page.goto("/");
	const order = await tabOrder(page);
	const names = order.map((o) => o.split(":")[0]);
	const name = order.findIndex((o) => o.startsWith("a:") && o.includes("Domagala"));
	const research = names.indexOf("button#research-button");
	const theme = names.indexOf("button#theme-button");
	expect(name).toBe(0);
	expect(research).toBeGreaterThan(name);
	expect(theme).toBeGreaterThan(research);
	// four nav items (About, Research, CV, Logbook), the photography link, the footer links, and the theme toggle
	expect(order.length).toBeGreaterThanOrEqual(9);
	expect(order.some((o) => o.includes("#research-menu"))).toBe(false);
});

test("every control shows a visible focus ring from the keyboard", async ({ page }) => {
	await page.goto(VIEW_URL.cv!);
	await page.evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
	const missing: string[] = [];
	for (let i = 0; i < 40; i++) {
		await page.keyboard.press("Tab");
		const r = await page.evaluate(() => {
			const el = document.activeElement as HTMLElement;
			const cs = getComputedStyle(el);
			return {
				id: `${el.tagName}:${(el.innerText || "").trim().slice(0, 20)}`,
				ring: cs.outlineStyle !== "none" && parseFloat(cs.outlineWidth) > 0,
				body: el === document.body,
			};
		});
		if (r.body) break;
		if (!r.ring) missing.push(r.id);
	}
	expect(missing).toEqual([]);
});

test("the Research dropdown works from the keyboard", async ({ page }) => {
	await page.goto("/");
	const button = page.locator("#research-button");
	const menu = page.locator("#research-menu");
	await button.focus();
	await page.keyboard.press("Enter");
	await expect(menu).toBeVisible();
	await expect(button).toHaveAttribute("aria-expanded", "true");
	await page.keyboard.press("Tab");
	expect(await page.evaluate(() => !!document.activeElement?.closest("#research-menu"))).toBe(true);
	// Escape closes it and returns focus to the button
	await page.keyboard.press("Escape");
	await expect(menu).toBeHidden();
	await expect(button).toBeFocused();
	await expect(button).toHaveAttribute("aria-expanded", "false");
	// tabbing past the last item closes it too
	await page.keyboard.press("Space");
	await expect(menu).toBeVisible();
	const items = await menu.locator("a").count();
	for (let i = 0; i <= items; i++) await page.keyboard.press("Tab");
	await expect(menu).toBeHidden();
	await expect(button).toHaveAttribute("aria-expanded", "false");
});

test("choosing a section by keyboard opens it in place and moves focus to its heading", async ({ page }) => {
	await page.goto("/");
	await page.locator("#research-button").focus();
	await page.keyboard.press("Enter");
	await page.keyboard.press("Tab");
	await page.keyboard.press("Enter");
	await waitFor(page, () => location.pathname.startsWith("/research/"));
	await waitFor(page, () => !!document.querySelector("#panel.open > article"));
	await expect(page.locator("#panel article > h2")).toBeFocused();
	await expect(page.locator("#research-menu")).toBeHidden();
	// focus is inside the panel: Shift+Tab from the heading reaches its Back link
	await page.keyboard.press("Shift+Tab");
	await expect(page.locator("#panel .back")).toBeFocused();
	// Escape returns to the landing view; focus leaves the closing panel for the name, the link home
	await page.keyboard.press("Escape");
	await waitFor(page, () => !document.body.classList.contains("zoomed"));
	await expect(page.locator("#slip .name")).toBeFocused();
});

test("a closed panel is inert, so its old article is out of the Tab order", async ({ page }) => {
	await page.goto("/");
	expect(await page.locator("#panel").evaluate((el) => (el as HTMLElement).inert)).toBe(true);
	await openView(page, "about");
	expect(await page.locator("#panel").evaluate((el) => (el as HTMLElement).inert)).toBe(false);
	await openView(page, "landing");
	expect(await page.locator("#panel").evaluate((el) => (el as HTMLElement).inert)).toBe(true);
	const order = await tabOrder(page);
	expect(order.some((o) => o.includes("Back"))).toBe(false);
});
