// Link-preview, canonical, sitemap and robots output (M4.4). Pure functions of the site's address, so both
// states, domain known and domain still TBA, are unit-tested. Canonical links, og:url, og:image and sitemap
// entries must be absolute URLs, so while content/site.md's site_url is TBA they are left out rather than guessed.

// The link-preview image in public/ (generated from the landing view by npm run og) and its size (px)
export const PREVIEW_IMAGE = "/og.png";
export const PREVIEW_WIDTH = 1200;
export const PREVIEW_HEIGHT = 630;

// An absolute URL for a site path, or undefined while the site's address is unknown
export function absoluteUrl(siteUrl: string | undefined, path: string): string | undefined {
	if (!siteUrl) return undefined;
	return siteUrl.replace(/\/+$/, "") + (path.startsWith("/") ? path : "/" + path);
}

export interface PageMeta {
	canonical: string | undefined;
	// <meta property="og:…" content="…">
	og: [string, string][];
	// <meta name="twitter:…" content="…">
	twitter: [string, string][];
}

export function pageMeta(p: {
	siteUrl: string | undefined;
	path: string;
	title: string;
	description: string;
	siteName: string;
}): PageMeta {
	const canonical = absoluteUrl(p.siteUrl, p.path);
	const image = absoluteUrl(p.siteUrl, PREVIEW_IMAGE);
	const og: [string, string][] = [
		["og:type", "website"],
		["og:site_name", p.siteName],
		["og:title", p.title],
		["og:description", p.description],
	];
	if (canonical) og.push(["og:url", canonical]);
	if (image)
		og.push(
			["og:image", image],
			["og:image:type", "image/png"],
			["og:image:width", String(PREVIEW_WIDTH)],
			["og:image:height", String(PREVIEW_HEIGHT)],
		);
	const twitter: [string, string][] = [
		["twitter:card", image ? "summary_large_image" : "summary"],
		["twitter:title", p.title],
		["twitter:description", p.description],
	];
	if (image) twitter.push(["twitter:image", image]);
	return { canonical, og, twitter };
}

const escapeXml = (s: string) =>
	s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

// sitemap.xml: every page, or an empty (still valid) list while the site's address is unknown
export function sitemapXml(siteUrl: string | undefined, paths: readonly string[]): string {
	const urls = paths
		.map((p) => absoluteUrl(siteUrl, p))
		.filter((u): u is string => !!u)
		.map((u) => `\t<url><loc>${escapeXml(u)}</loc></url>\n`)
		.join("");
	return (
		'<?xml version="1.0" encoding="UTF-8"?>\n' +
		'<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' +
		urls +
		"</urlset>\n"
	);
}

// robots.txt: everything may be crawled; the sitemap is named once the site's address is known
export function robotsTxt(siteUrl: string | undefined, sitemapPath: string): string {
	const sitemap = absoluteUrl(siteUrl, sitemapPath);
	return `User-agent: *\nAllow: /\n${sitemap ? `\nSitemap: ${sitemap}\n` : ""}`;
}
