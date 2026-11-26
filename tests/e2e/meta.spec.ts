// M4.4 page metadata: per-page title and description, Open Graph and Twitter tags, canonical URL (only once
// content/site.md has a site_url), icons, sitemap.xml and robots.txt; in-place navigation swaps the tags.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { expect, test, type Page } from "@playwright/test";
import { parse } from "yaml";
import { waitFor } from "./support/freeze.ts";
import { navigate, VIEW_URL } from "./support/routes.ts";

const fm = (file: string) =>
	parse(/^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join("content", file), "utf8"))![1]!) as Record<
		string,
		unknown
	>;
const site = fm("site.md") as {
	meta_title: string;
	meta_title_suffix: string;
	meta_description: string;
	site_url: string;
};
const domainKnown = site.site_url !== "TBA";

// Expected title and description for each page, straight from content/
const PAGES: { path: string; title: string; description: string }[] = [
	{ path: "/", title: site.meta_title, description: site.meta_description },
	{
		path: "/logbook",
		title: String(fm("logbook.md").title) + site.meta_title_suffix,
		description: site.meta_description,
	},
];
for (const [name, url] of Object.entries(VIEW_URL)) {
	if (!/^\/(about|cv|research\/)/.test(url)) continue;
	const file = name === "about" || name === "cv" ? `${name}.md` : `research/${url.split("/").pop()}.md`;
	const d = fm(file) as { title: string; lede: string };
	PAGES.push({ path: url, title: d.title + site.meta_title_suffix, description: d.lede });
}

const head = (page: Page) =>
	page.evaluate(() => {
		const all = (sel: string) =>
			[...document.head.querySelectorAll(sel)].map(
				(el) => el.getAttribute("content") ?? el.getAttribute("href"),
			);
		return {
			title: document.title,
			titles: document.head.querySelectorAll("title").length,
			description: all('meta[name="description"]'),
			ogTitle: all('meta[property="og:title"]'),
			ogDescription: all('meta[property="og:description"]'),
			ogUrl: all('meta[property="og:url"]'),
			ogImage: all('meta[property="og:image"]'),
			twitterCard: all('meta[name="twitter:card"]'),
			canonical: all('link[rel="canonical"]'),
			icons: all('link[rel="icon"], link[rel="apple-touch-icon"]'),
		};
	});

for (const p of PAGES) {
	test(`${p.path} has its own title, description and link-preview tags`, async ({ page }) => {
		await page.goto(p.path);
		const h = await head(page);
		expect(h.title).toBe(p.title);
		expect(h.titles).toBe(1);
		expect(h.description).toEqual([p.description]);
		expect(h.ogTitle).toEqual([p.title]);
		expect(h.ogDescription).toEqual([p.description]);
		expect(h.twitterCard).toHaveLength(1);
		expect(h.icons).toHaveLength(3);
		if (domainKnown) {
			const url = site.site_url.replace(/\/$/, "") + p.path;
			expect(h.canonical).toEqual([url]);
			expect(h.ogUrl).toEqual([url]);
			expect(h.ogImage).toHaveLength(1);
		} else {
			// absolute URLs cannot be built without the domain, so these wait for site_url
			expect(h.canonical).toEqual([]);
			expect(h.ogUrl).toEqual([]);
			expect(h.ogImage).toEqual([]);
		}
	});
}

test("in-place navigation swaps the title and tags, without duplicates", async ({ page }) => {
	await page.goto("/");
	const target = PAGES.find((p) => p.path === VIEW_URL.cv)!;
	await navigate(page, target.path);
	await waitFor(page, () => !!document.querySelector('#panel.open > article[data-view="cv"]'));
	let h = await head(page);
	expect(h.title).toBe(target.title);
	expect(h.description).toEqual([target.description]);
	expect(h.ogTitle).toEqual([target.title]);
	await page.goBack();
	await waitFor(page, () => !document.body.classList.contains("zoomed"));
	h = await head(page);
	expect(h.title).toBe(site.meta_title);
	expect(h.description).toEqual([site.meta_description]);
});

test("robots.txt and sitemap.xml are served", async ({ request }) => {
	const robots = await request.get("/robots.txt");
	expect(robots.status()).toBe(200);
	expect(await robots.text()).toContain("User-agent: *");
	const sitemap = await request.get("/sitemap.xml");
	expect(sitemap.status()).toBe(200);
	const xml = await sitemap.text();
	expect(xml).toContain("<urlset");
	// one entry per page once the domain is known, none before
	expect((xml.match(/<loc>/g) ?? []).length).toBe(domainKnown ? PAGES.length : 0);
});
