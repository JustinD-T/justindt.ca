import { describe, expect, it } from "vitest";
import { absoluteUrl, pageMeta, robotsTxt, sitemapXml } from "../../src/lib/seo.ts";

const page = { path: "/about", title: "About me | A", description: "Lede.", siteName: "A" };

describe("absoluteUrl", () => {
	it("joins the site address and a path, or gives nothing while the address is unknown", () => {
		expect(absoluteUrl("https://example.org/", "/about")).toBe("https://example.org/about");
		expect(absoluteUrl("https://example.org", "/")).toBe("https://example.org/");
		expect(absoluteUrl(undefined, "/about")).toBeUndefined();
	});
});

describe("pageMeta", () => {
	it("with a known address: canonical, og:url and a large preview image", () => {
		const m = pageMeta({ ...page, siteUrl: "https://example.org" });
		expect(m.canonical).toBe("https://example.org/about");
		expect(Object.fromEntries(m.og)).toMatchObject({
			"og:title": "About me | A",
			"og:description": "Lede.",
			"og:url": "https://example.org/about",
			"og:image": "https://example.org/og.png",
			"og:image:width": "1200",
			"og:image:height": "630",
		});
		expect(Object.fromEntries(m.twitter)).toMatchObject({
			"twitter:card": "summary_large_image",
			"twitter:image": "https://example.org/og.png",
		});
	});

	it("while the address is TBA: no canonical, og:url or image (they must be absolute)", () => {
		const m = pageMeta({ ...page, siteUrl: undefined });
		expect(m.canonical).toBeUndefined();
		const og = Object.fromEntries(m.og);
		expect(og["og:title"]).toBe("About me | A");
		expect(og["og:url"]).toBeUndefined();
		expect(og["og:image"]).toBeUndefined();
		expect(Object.fromEntries(m.twitter)["twitter:card"]).toBe("summary");
	});
});

describe("sitemap and robots", () => {
	it("lists every page with an absolute URL", () => {
		const xml = sitemapXml("https://example.org", ["/", "/about", "/research/a&b"]);
		expect(xml).toContain("<loc>https://example.org/</loc>");
		expect(xml).toContain("<loc>https://example.org/about</loc>");
		expect(xml).toContain("<loc>https://example.org/research/a&amp;b</loc>");
	});

	it("is an empty but valid list while the address is TBA", () => {
		const xml = sitemapXml(undefined, ["/", "/about"]);
		expect(xml).toContain("<urlset");
		expect(xml).not.toContain("<url>");
	});

	it("robots.txt names the sitemap only when the address is known", () => {
		expect(robotsTxt("https://example.org", "/sitemap.xml")).toContain(
			"Sitemap: https://example.org/sitemap.xml",
		);
		expect(robotsTxt(undefined, "/sitemap.xml")).not.toContain("Sitemap");
		expect(robotsTxt(undefined, "/sitemap.xml")).toContain("Allow: /");
	});
});
