import { describe, expect, it } from "vitest";
import { normalizePath, resolveRoute, sameRoute, type SkyRoutes } from "../../src/sky/routes.ts";

const routes: SkyRoutes = {
	home: "/",
	pages: { "/about": "about", "/cv": "cv", "/research/meteors": "wmg" },
	logbook: { path: "/logbook", body: "skylark", entries: { skylark: "skylark", cfs: "cfs", soph: null } },
	bodies: { about: "/about", wmg: "/research/meteors", cfs: "/logbook#cfs" },
};
const at = (href: string) => resolveRoute(routes, new URL(href, "https://example.test"));

describe("normalizePath", () => {
	it("treats .html, index and trailing slashes as the same page", () => {
		expect(normalizePath("/about.html")).toBe("/about");
		expect(normalizePath("/about/")).toBe("/about");
		expect(normalizePath("/index.html")).toBe("/");
		expect(normalizePath("/")).toBe("/");
		expect(normalizePath("/research/meteors.html")).toBe("/research/meteors");
	});
});

describe("resolveRoute", () => {
	it("maps the landing page to no body", () => {
		expect(at("/")).toEqual({ path: "/", body: null, entry: null, plainSphere: false });
		expect(at("/index.html")?.body).toBeNull();
	});

	it("maps section pages to their bodies", () => {
		expect(at("/about")?.body).toBe("about");
		expect(at("/research/meteors.html")?.body).toBe("wmg");
		// a #fragment on a section page (the CV's #pdf) does not change the view
		expect(sameRoute(at("/cv#pdf"), at("/cv"))).toBe(true);
	});

	it("opens the default log body with no entry for /logbook (owner ruling)", () => {
		expect(at("/logbook")).toEqual({
			path: "/logbook",
			body: "skylark",
			entry: null,
			plainSphere: false,
		});
		expect(at("/logbook#nothing")?.entry).toBeNull();
	});

	it("zooms a logbook entry's own body, or the default body with the sphere when it has none", () => {
		expect(at("/logbook#cfs")).toEqual({
			path: "/logbook",
			body: "cfs",
			entry: "cfs",
			plainSphere: false,
		});
		expect(at("/logbook#soph")).toEqual({
			path: "/logbook",
			body: "skylark",
			entry: "soph",
			plainSphere: true,
		});
		expect(at("/logbook#skylark")?.plainSphere).toBe(false);
	});

	it("ignores inherited property names and malformed escapes", () => {
		expect(at("/logbook#constructor")?.entry).toBeNull();
		expect(at("/logbook#%E0%A4%A")?.entry).toBeNull();
	});

	it("returns null for URLs that are not views", () => {
		expect(at("/files/cv.pdf")).toBeNull();
		expect(at("/research")).toBeNull();
	});
});

describe("sameRoute", () => {
	it("compares page, body and entry", () => {
		expect(sameRoute(at("/logbook#cfs"), at("/logbook#cfs"))).toBe(true);
		expect(sameRoute(at("/logbook#cfs"), at("/logbook"))).toBe(false);
		expect(sameRoute(at("/about"), at("/cv"))).toBe(false);
		expect(sameRoute(null, at("/"))).toBe(false);
	});
});
