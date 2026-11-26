// In-place navigation between the site's pages with the History API (01-BRIEF.md "Routing").
// Every URL is a real, server-rendered page. With JavaScript, clicking an internal link (or a body) pushes the
// new URL, swaps in that page's panel article and head metadata, and runs the zoom and panel transitions
// without a reload; Back and Forward play the same transitions in reverse. Pages are fetched once and kept.
import type { SkyDom } from "./dom.ts";
import { normalizePath, resolveRoute, sameRoute, type Route, type SkyRoutes } from "./routes.ts";
import type { Sections } from "./sections.ts";

// What the router takes from a page: its panel article and its per-page head elements
interface Page {
	article: Element | null;
	title: string;
	meta: Element[];
}

export interface Router {
	readonly current: Route;
	// Navigate to a URL: in place if it is one of the site's views, otherwise as a normal page load
	go(href: string): void;
	// Open the page a body links to (its section, or its logbook entry)
	goBody(id: string): void;
	goHome(): void;
}

// The router of this page, for the input handlers (a page has exactly one)
let active: Router | null = null;
export function goBody(id: string): void {
	active?.goBody(id);
}
export function goHome(): void {
	active?.goHome();
}

function snapshot(doc: Document): Page {
	return {
		article: doc.querySelector("#panel > article"),
		title: doc.title,
		meta: [...doc.head.querySelectorAll("[data-page-meta]")].map((el) => el.cloneNode(true) as Element),
	};
}

export function createRouter(dom: SkyDom, sections: Sections, routes: SkyRoutes, initial: Route): Router {
	let current = initial;
	// Pages already loaded, by normalised path; the page we booted on needs no fetch
	const ready = new Map<string, Page>([[initial.path, snapshot(document)]]);
	const pending = new Map<string, Promise<Page>>();

	const load = (path: string): Promise<Page> => {
		const have = ready.get(path);
		if (have) return Promise.resolve(have);
		let p = pending.get(path);
		if (!p) {
			p = fetch(path, { credentials: "same-origin" })
				.then((r) => {
					if (!r.ok) throw new Error(`router: ${path} answered ${r.status}`);
					return r.text();
				})
				.then((html) => {
					const page = snapshot(new DOMParser().parseFromString(html, "text/html"));
					ready.set(path, page);
					return page;
				});
			// a failed fetch may be retried on the next visit
			p.catch(() => pending.delete(path));
			pending.set(path, p);
		}
		return p;
	};

	const swapMeta = (page: Page) => {
		document.title = page.title;
		for (const el of document.head.querySelectorAll("[data-page-meta]")) el.remove();
		document.head.append(...page.meta.map((el) => el.cloneNode(true)));
	};

	const swapArticle = (page: Page) => {
		const now = dom.panel.querySelector(":scope > article");
		if (!page.article || now === page.article) return;
		if (now) now.replaceWith(page.article);
		else dom.panel.append(page.article);
	};

	const apply = (route: Route) => {
		current = route;
		const page = ready.get(route.path);
		if (page) swapMeta(page);
		if (!route.body) {
			// the landing view: the panel fades out with the old article still in it
			sections.close();
			if (!page) load(route.path).then((p) => current === route && swapMeta(p), noop);
			return;
		}
		if (page) {
			swapArticle(page);
			sections.open(route, { panel: true, instant: false });
			return;
		}
		// zoom now; the panel opens when its article arrives
		sections.open(route, { panel: false, instant: false });
		load(route.path).then(
			(p) => {
				if (current !== route) return;
				swapMeta(p);
				swapArticle(p);
				sections.showPanel(route, false);
			},
			// offline or a server error: load the URL (already in the address bar) as a normal page
			() => current === route && location.reload(),
		);
	};

	const go = (href: string) => {
		const url = new URL(href, location.href);
		const route = resolveRoute(routes, url);
		if (!route) return location.assign(url.href);
		if (sameRoute(route, current)) return;
		history.pushState(null, "", url.href);
		apply(route);
	};

	// Back and Forward (and #hash edits in the address bar)
	addEventListener("popstate", () => {
		const route = resolveRoute(routes, new URL(location.href));
		if (!route) return location.reload();
		if (!sameRoute(route, current)) apply(route);
	});

	// Internal links navigate in place. Modified clicks (new tab, download), other windows, other sites, and
	// links that are not one of the site's views (PDFs) are left to the browser.
	document.addEventListener("click", (e) => {
		if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
		const a = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[href]") : null;
		if (!a || (a.target && a.target !== "_self") || a.hasAttribute("download")) return;
		const url = new URL(a.href, location.href);
		if (url.origin !== location.origin || !resolveRoute(routes, url)) return;
		e.preventDefault();
		go(url.href);
	});

	// Fetch every page once the current one has loaded, so in-place navigation rarely waits
	const prefetch = () => {
		const paths = [routes.home, ...Object.keys(routes.pages), routes.logbook.path];
		for (const p of paths) load(normalizePath(p)).catch(noop);
	};
	if (document.readyState === "complete") setTimeout(prefetch, 0);
	else addEventListener("load", () => setTimeout(prefetch, 0), { once: true });

	const router: Router = {
		get current() {
			return current;
		},
		go,
		goBody: (id) => {
			const href = routes.bodies[id];
			if (href) go(href);
		},
		goHome: () => go(routes.home),
	};
	active = router;
	return router;
}

function noop(): void {}
