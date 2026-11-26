// Section URLs for the e2e tests, read from content/ the same way the site builds them (src/lib/content.ts):
// /about, /cv, /research/<file name>, and /logbook#<entry id> for log bodies.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import type { Page } from "@playwright/test";
import { parse } from "yaml";
import { waitFor } from "./freeze.ts";

function frontmatter(file: string): Record<string, unknown> {
	const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(file, "utf8"));
	return m ? (parse(m[1]!) as Record<string, unknown>) : {};
}

function buildUrls(): Record<string, string> {
	const urls: Record<string, string> = { landing: "/", about: "/about", cv: "/cv", logbook: "/logbook" };
	const dir = join("content", "research");
	for (const f of readdirSync(dir).filter((n) => n.endsWith(".md"))) {
		const body = frontmatter(join(dir, f)).body;
		if (typeof body === "string") urls[body] = `/research/${f.replace(/\.md$/, "")}`;
	}
	const log = frontmatter(join("content", "logbook.md")).entries as { id: string; body?: string }[];
	for (const e of log) if (e.body) urls[e.body] = `/logbook#${e.id}`;
	return urls;
}

// View name (a body id, "landing", or "logbook") → URL
export const VIEW_URL: Readonly<Record<string, string>> = buildUrls();

// Logbook entry ids in content order, and the ids of entries that have no body of their own
export const LOG_ENTRIES = (
	frontmatter(join("content", "logbook.md")).entries as { id: string; body?: string }[]
).map((e) => ({ id: e.id, body: e.body ?? null }));

// Click an internal link the way a visitor would, so the router handles it in place
export async function navigate(page: Page, url: string): Promise<void> {
	await page.evaluate((u) => {
		const a = document.createElement("a");
		a.href = u;
		document.body.append(a);
		a.click();
		a.remove();
	}, url);
}

// Open a view in place and wait until it is showing: zoomed with the panel open, or back on the landing view
export async function openView(page: Page, view: string): Promise<void> {
	const url = VIEW_URL[view];
	if (!url) throw new Error(`no URL for view "${view}"`);
	await navigate(page, url);
	if (view === "landing") await waitFor(page, () => !document.body.classList.contains("zoomed"));
	else
		await waitFor(
			page,
			() =>
				document.body.classList.contains("zoomed") &&
				!!document.querySelector("#panel.open > article"),
		);
}
