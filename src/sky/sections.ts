// Opening and closing a section: zoom state, which panel article shows, and the logbook highlight.
// M1 navigates with #hash views like the prototype; M4 replaces the hash handling with router.ts.
import { DEEP_LINK_DELAY_MS, LOG_SCROLL_DELAY_MS } from "../config/interaction.ts";
import type { SkyDom } from "./dom.ts";
import { measureObjectBand } from "./layout.ts";
import { closeMenu } from "./menu.ts";
import { resetObjects, type Objects } from "./objects/index.ts";
import type { Body, Sky } from "./types.ts";

// The hash that means "landing view"
const LANDING = "sky";
// Panel article for every logbook entry; other bodies use their own id
const LOGBOOK_VIEW = "logbook";
// Logbook entry elements carry this id prefix (the bare id is the hash)
const ENTRY_PREFIX = "log-";

export function go(id: string): void {
	location.hash = id;
}

export function goLanding(): void {
	go(LANDING);
}

export interface Sections {
	route(): void;
}

export function createSections(sky: Sky, dom: SkyDom, objs: Objects): Sections {
	const entries = [...dom.panel.querySelectorAll<HTMLElement>(".entry")];
	const entryIds = entries.map((el) => el.id.slice(ENTRY_PREFIX.length));
	const firstLogBody = sky.bodies.find((b) => b.def.type === "log") ?? null;

	const open = (body: Body, id: string) => {
		sky.sel = body;
		sky.mode = "zoom";
		sky.hovered = null;
		sky.cursor.active = false;
		const isLog = body.def.type === "log";
		// a log entry with its own body shows that body's animation; entries without one show the sphere
		sky.animation = isLog && body.def.id !== id ? "sphere" : body.def.animation;
		resetObjects(objs);
		sky.comets.length = 0;
		document.body.classList.add("zoomed");
		closeMenu(dom);
		const view = isLog ? LOGBOOK_VIEW : body.def.id;
		for (const a of dom.panel.querySelectorAll<HTMLElement>("[data-view]"))
			a.hidden = a.dataset.view !== view;
		for (const el of entries) el.classList.toggle("hit", el.id === ENTRY_PREFIX + id);
		dom.panel.classList.add("open");
		dom.panel.scrollTop = 0;
		// on phones the bottom sheet height depends on this section, and the object sits above it
		measureObjectBand(sky, dom);
		if (isLog && id !== entryIds[0]) {
			const el = document.getElementById(ENTRY_PREFIX + id);
			if (el)
				setTimeout(
					() => el.scrollIntoView({ behavior: "smooth", block: "nearest" }),
					LOG_SCROLL_DELAY_MS,
				);
		}
	};

	const close = () => {
		sky.mode = "land";
		document.body.classList.remove("zoomed");
		dom.panel.classList.remove("open");
	};

	const route = () => {
		const id = location.hash.slice(1);
		if (!id || id === LANDING) return close();
		const body = sky.bodies.find((b) => b.def.id === id) ?? (entryIds.includes(id) ? firstLogBody : null);
		if (!body) return close();
		open(body, id);
	};

	addEventListener("hashchange", route);
	// In-panel jump links (e.g. the CV lede's "my CV" → the download sentence) scroll the panel instead of
	// changing the #hash, which in this single-page setup would close the section
	dom.panel.addEventListener("click", (e) => {
		const link = e.target instanceof Element ? e.target.closest<HTMLAnchorElement>("a[data-jump]") : null;
		const id = link?.getAttribute("href")?.slice(1);
		const target = id ? link?.closest("article")?.querySelector<HTMLElement>(`#${CSS.escape(id)}`) : null;
		if (!target) return;
		e.preventDefault();
		target.scrollIntoView({ behavior: sky.reduceMotion ? "auto" : "smooth", block: "center" });
	});
	// deep links open after the entry glide finishes
	if (location.hash && location.hash !== "#" + LANDING) {
		setTimeout(route, sky.reduceMotion ? 0 : DEEP_LINK_DELAY_MS);
	}
	return { route };
}
