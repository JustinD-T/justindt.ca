// M3.5 text coverage: every visible string, on every view, in both themes, at desktop and phone sizes, comes
// from content/. Collects the page's innerText, the document title, aria-label/alt/title attributes, and the
// canvas text in #sky-text, and fails with each string that is not built from content strings.
import { expect, test, type BrowserContextOptions } from "@playwright/test";
import { readFileSync } from "node:fs";
import { parse } from "yaml";
import { contentStrings, covered } from "./support/content-corpus.ts";
import { openView } from "./support/routes.ts";

const CORPUS = contentStrings();
const VIEWS = ["landing", "about", "wmg", "submm", "delft", "pha", "cv", "skylark"];
const DEVICES: [string, BrowserContextOptions][] = [
	["desktop", { viewport: { width: 1440, height: 900 } }],
	["phone", { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true }],
];

for (const [device, opts] of DEVICES) {
	for (const theme of ["dark", "light"]) {
		test(`all text comes from content/ (${device}, ${theme})`, async ({ browser }) => {
			const context = await browser.newContext(opts);
			const page = await context.newPage();
			if (theme === "light")
				await page.addInitScript(() => localStorage.setItem("orbit-theme", "light"));
			await page.goto("/");
			const offenders: string[] = [];
			for (const view of VIEWS) {
				if (view !== "landing") {
					await openView(page, view);
				}
				const found = await page.evaluate(() => {
					const out: { text: string; where: string }[] = [];
					for (const line of document.body.innerText.split("\n"))
						out.push({ text: line, where: "page text" });
					out.push({ text: document.title, where: "<title>" });
					for (const el of document.querySelectorAll("[aria-label], [alt], [title]")) {
						for (const a of ["aria-label", "alt", "title"]) {
							const v = el.getAttribute(a);
							if (v)
								out.push({
									text: v,
									where: `${el.tagName.toLowerCase()}${el.id ? "#" + el.id : ""} ${a}`,
								});
						}
					}
					const leaves = (v: unknown): string[] =>
						typeof v === "string"
							? [v]
							: v && typeof v === "object"
								? Object.values(v).flatMap(leaves)
								: [];
					for (const s of leaves(JSON.parse(document.getElementById("sky-text")!.textContent!)))
						out.push({ text: s, where: "#sky-text (canvas)" });
					return out;
				});
				for (const f of found) {
					if (f.text.trim() && !covered(f.text, CORPUS))
						offenders.push(`[${view}] ${f.where}: "${f.text.trim()}"`);
				}
			}
			await context.close();
			expect([...new Set(offenders)], "strings not found in content/").toEqual([]);
		});
	}
}

test("the coverage check catches text that is not in content/", () => {
	// a caption line as the page prints it (prefix + caption), with the renderer's curly quotes
	const fm = (file: string) =>
		parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, "utf8"))![1]!) as Record<string, unknown>;
	const prefix = String(fm("content/site.md").figure_prefix);
	const caption = String((fm("content/about.md").figure as { caption: string }).caption);
	expect(covered(`${prefix} ${caption}`.replace(/'/g, "’"), CORPUS)).toBe(true);
	expect(covered("Hand-written label", CORPUS)).toBe(false);
	expect(covered("Close", CORPUS)).toBe(false);
});
