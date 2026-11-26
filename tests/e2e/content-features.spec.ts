// Owner-requested content features (2026-11-26): the CV lede's link down to the PDF sentence, and the
// optional full-report PDF after each research project's Outputs line (hidden while its pdf field is empty).
import { expect, test } from "@playwright/test";
import { waitFor } from "./support/freeze.ts";

test("the CV lede link scrolls down to the PDF sentence and keeps the section open", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 600 });
	await page.goto("/#cv");
	await waitFor(page, () => document.body.classList.contains("zoomed"));
	const cv = page.locator('#panel [data-view="cv"]');
	await expect(cv).toBeVisible();
	const link = cv.locator("a[data-jump]");
	await expect(link).toHaveAttribute("href", "#pdf");
	await link.click();
	// the panel scrolled the sentence into view, the URL hash did not change, and the section is still open
	await expect(cv.locator("#pdf")).toBeInViewport();
	expect(new URL(page.url()).hash).toBe("#cv");
	expect(await page.evaluate(() => document.body.classList.contains("zoomed"))).toBe(true);
});

test("research report links stay hidden while their pdf field is empty", async ({ page }) => {
	await page.goto("/");
	// no research file sets pdf yet, so no report link (or Coming soon for one) appears anywhere
	for (const view of ["wmg", "submm", "delft", "pha"]) {
		const notes = page.locator(`#panel [data-view="${view}"] .notes`);
		expect(await notes.evaluate((el) => el.textContent ?? "")).not.toMatch(/\(PDF\)/);
	}
});
