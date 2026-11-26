// The site's URLs as the canvas sees them, read from the <script type="application/json" id="sky-routes"> tag
// that the layout writes from src/lib/content.ts (the one place research slugs are mapped to body ids).
// resolveRoute() turns a URL into what the canvas should show; it has no DOM access, so it is unit-tested.

export interface SkyRoutes {
	// The landing page
	home: string;
	// Section page path → the body it zooms into (About, CV, research projects)
	pages: Record<string, string>;
	logbook: {
		path: string;
		// The body /logbook zooms into when no entry is named (the first log body in src/config/bodies.ts)
		body: string;
		// Entry id → its own body, or null for an entry without one (shown on the default body with the sphere)
		entries: Record<string, string | null>;
	};
	// Body id → the URL clicking it opens
	bodies: Record<string, string>;
}

// What a URL shows. body null is the landing view.
export interface Route {
	// Normalised page path (no .html, no trailing slash)
	path: string;
	body: string | null;
	// Logbook entry named by the URL's #hash: underlined and scrolled to
	entry: string | null;
	// True when the entry has no body of its own, so the default log body shows the plain sphere
	plainSphere: boolean;
}

export function readSkyRoutes(): SkyRoutes {
	const el = document.getElementById("sky-routes");
	if (!el?.textContent) throw new Error("sky: missing #sky-routes JSON in the page");
	return JSON.parse(el.textContent) as SkyRoutes;
}

// /about, /about.html and /about/ are the same page; so are /, /index and /index.html
export function normalizePath(pathname: string): string {
	let p = pathname.replace(/\.html$/, "").replace(/\/index$/, "/");
	if (p.length > 1) p = p.replace(/\/+$/, "");
	return p || "/";
}

// The route for a URL, or null if the URL is not one of the site's views (a PDF, an unknown page)
export function resolveRoute(routes: SkyRoutes, url: URL): Route | null {
	const path = normalizePath(url.pathname);
	if (path === normalizePath(routes.home)) return { path, body: null, entry: null, plainSphere: false };
	const page = routes.pages[path];
	if (page) return { path, body: page, entry: null, plainSphere: false };
	const log = routes.logbook;
	if (path !== normalizePath(log.path)) return null;
	let id = "";
	try {
		id = decodeURIComponent(url.hash.slice(1));
	} catch {
		// a malformed %-escape names no entry
	}
	if (!Object.hasOwn(log.entries, id)) return { path, body: log.body, entry: null, plainSphere: false };
	const own = log.entries[id] ?? null;
	return { path, body: own ?? log.body, entry: id, plainSphere: own === null };
}

// Two routes show the same thing (same page, body and entry)
export function sameRoute(a: Route | null, b: Route | null): boolean {
	return !!a && !!b && a.path === b.path && a.body === b.body && a.entry === b.entry;
}
