// /sitemap.xml: every page with its absolute URL (empty while content/site.md's site_url is TBA)
import type { APIRoute } from "astro";
import { loadContent } from "../lib/content.ts";
import { sitemapXml } from "../lib/seo.ts";

export const GET: APIRoute = async () => {
	const c = await loadContent();
	return new Response(sitemapXml(c.siteUrl, c.pagePaths), {
		headers: { "Content-Type": "application/xml; charset=utf-8" },
	});
};
