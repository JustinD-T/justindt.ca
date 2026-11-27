// Owner-requested content features (2026-11-26): the CV lede's link down to the PDF sentence, and the
// optional full-report PDF after each research project's Outputs line (hidden while its pdf field is empty,
// "Coming soon" while TBA or missing, otherwise a link).
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test } from "@playwright/test";
import { parse } from "yaml";

test("the CV lede link scrolls down to the PDF sentence and keeps the section open", async ({ page }) => {
	await page.setViewportSize({ width: 1280, height: 600 });
	await page.goto("/cv");
	const cv = page.locator('#panel [data-view="cv"]');
	await expect(cv).toBeVisible();
	const link = cv.locator("a[data-jump]");
	await expect(link).toHaveAttribute("href", "#pdf");
	await link.click();
	// the panel scrolled the sentence into view, the URL did not change, and the section is still open
	await expect(cv.locator("#pdf")).toBeInViewport();
	expect(new URL(page.url()).pathname).toBe("/cv");
	expect(new URL(page.url()).hash).toBe("");
	expect(await page.evaluate(() => document.body.classList.contains("zoomed"))).toBe(true);
});

test("each research report link follows its pdf field: hidden, Coming soon, or a working link", async ({
	page,
}) => {
	const dir = join("content", "research");
	for (const file of readdirSync(dir).filter((n) => n.endsWith(".md"))) {
		const fm = parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(dir, file), "utf8"))![1]!) as {
			pdf?: string | null;
			pdf_link_text: string;
		};
		const slug = file.replace(/\.md$/, "");
		await page.goto(`/research/${slug}`);
		const notes = page.locator("#panel .notes");
		const pdf = fm.pdf?.trim();
		const link = notes.locator("a", { hasText: fm.pdf_link_text });
		if (!pdf) {
			// empty hides it
			expect(await notes.evaluate((el) => el.textContent ?? ""), slug).not.toContain(fm.pdf_link_text);
		} else if (pdf !== "TBA" && existsSync(join("public", pdf))) {
			// a real file becomes a link that loads
			await expect(link, slug).toHaveAttribute("href", pdf);
			expect((await page.request.get(pdf)).status(), slug).toBe(200);
		} else {
			// TBA or a missing file: the label as plain text, then Coming soon
			await expect(link, slug).toHaveCount(0);
			await expect(notes.locator(".tba"), slug).toHaveCount(1);
		}
	}
});
