// Opening and closing a section: zoom state, the panel, and the logbook highlight. router.ts decides what to
// show from the URL and puts the right article in the panel; this module only changes the view.
import type { AnimationKind } from "../config/bodies.ts";
import { LOG_SCROLL_DELAY_MS } from "../config/interaction.ts";
import type { SkyDom } from "./dom.ts";
import { measureObjectBand } from "./layout.ts";
import { closeMenu } from "./menu.ts";
import { resetObjects, type Objects } from "./objects/index.ts";
import type { Route } from "./routes.ts";
import type { Sky } from "./types.ts";

// The animation a log entry without its own body shows on the default log body
const PLAIN: AnimationKind = "sphere";

export interface Sections {
	// Zoom into the route's body. With panel false the panel stays closed until showPanel() (its article is
	// still loading). instant: the page loaded inside this section, so nothing animates.
	open(route: Route, opts: { panel: boolean; instant: boolean }): void;
	// Open the panel with the article now in it, underline and scroll to the route's logbook entry
	showPanel(route: Route, instant: boolean): void;
	close(): void;
}

export function createSections(sky: Sky, dom: SkyDom, objs: Objects): Sections {
	let scrollTimer = 0;

	// Keyboard and screen-reader users land on the new section's heading; a closed panel is inert, so its old
	// article is out of the Tab order and hidden from assistive technology
	dom.panel.inert = !dom.panel.classList.contains("open");

	const showPanel = (route: Route, instant: boolean) => {
		const entries = [...dom.panel.querySelectorAll<HTMLElement>(".entry")];
		for (const el of entries) el.classList.toggle("hit", !!route.entry && el.id === route.entry);
		dom.panel.classList.add("open");
		dom.panel.inert = false;
		// on phones the article scrolls inside the panel (the scroll buffer in panel.css), elsewhere the panel does
		dom.panel.scrollTop = 0;
		const article = dom.panel.querySelector(":scope > article");
		if (article) article.scrollTop = 0;
		if (!instant) dom.panel.querySelector<HTMLElement>("article > h2")?.focus({ preventScroll: true });
		// on phones the bottom sheet height depends on this section, and the object sits above it
		measureObjectBand(sky, dom);
		clearTimeout(scrollTimer);
		const hit = entries.find((el) => el.classList.contains("hit"));
		// the first entry is already in view at the top of the panel
		if (!hit || hit === entries[0]) return;
		const scroll = () =>
			hit.scrollIntoView({
				behavior: instant || sky.reduceMotion ? "auto" : "smooth",
				block: "nearest",
			});
		if (instant) scroll();
		else scrollTimer = window.setTimeout(scroll, LOG_SCROLL_DELAY_MS);
	};

	const open = (route: Route, opts: { panel: boolean; instant: boolean }) => {
		const body = sky.bodies.find((b) => b.def.id === route.body);
		if (!body) return;
		sky.sel = body;
		sky.mode = "zoom";
		sky.hovered = null;
		sky.cursor.active = false;
		sky.animation = route.plainSphere ? PLAIN : body.def.animation;
		resetObjects(objs);
		sky.comets.length = 0;
		document.body.classList.add("zoomed");
		closeMenu(dom);
		if (opts.panel) showPanel(route, opts.instant);
		else hidePanel();
	};

	const hidePanel = () => {
		// focus inside the panel would be lost when it goes inert: move it to the name, the link home
		if (dom.panel.contains(document.activeElement)) dom.slip.querySelector<HTMLElement>("a")?.focus();
		dom.panel.classList.remove("open");
		dom.panel.inert = true;
	};

	const close = () => {
		if (sky.mode === "zoom") sky.returned = true;
		sky.mode = "land";
		clearTimeout(scrollTimer);
		document.body.classList.remove("zoomed");
		hidePanel();
	};

	// In-panel jump links (the CV lede's "my CV" → the PDF sentence) scroll the panel smoothly. Without
	// JavaScript they are ordinary #fragment links that the browser follows.
	dom.panel.addEventListener("click", (e) => {
		const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[data-jump]") : null;
		const id = link?.hash.slice(1);
		const target = id ? link?.closest("article")?.querySelector<HTMLElement>(`#${CSS.escape(id)}`) : null;
		if (!target) return;
		e.preventDefault();
		target.scrollIntoView({ behavior: sky.reduceMotion ? "auto" : "smooth", block: "center" });
	});

	return { open, showPanel, close };
}
