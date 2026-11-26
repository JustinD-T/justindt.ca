// /robots.txt: the whole site may be crawled; names the sitemap once content/site.md's site_url is set
import type { APIRoute } from "astro";
import { loadContent, publicPath } from "../lib/content.ts";
import { robotsTxt } from "../lib/seo.ts";

export const GET: APIRoute = async () => {
	const c = await loadContent();
	return new Response(robotsTxt(c.siteUrl, publicPath("/sitemap.xml")), {
		headers: { "Content-Type": "text/plain; charset=utf-8" },
	});
};
