// Boots the canvas app and runs the frame loop. Order of setup and of each frame matches the prototype.
import { AUTO_ROTATE_SPEED, COMET_HINT_DELAY, HINT_DELAY, READY_DELAY_MS } from "../config/interaction.ts";
import { PHONE_TOUCH_QUERY } from "../config/layout.ts";
import { drawBodies } from "./bodies-draw.ts";
import { initialCamera, sectionPlacement, snapCamera, updateCamera } from "./camera.ts";
import { drawAim, drawComets } from "./comets.ts";
import { getDom } from "./dom.ts";
import { drawGrid } from "./grid.ts";
import { initInput } from "./input.ts";
import { layout, resize } from "./layout.ts";
import { initMenu } from "./menu.ts";
import { createObjects, drawObject, objectExtent } from "./objects/index.ts";
import { bodyScreen } from "./projection.ts";
import { createRouter } from "./router.ts";
import { normalizePath, readSkyRoutes, resolveRoute } from "./routes.ts";
import { createSections } from "./sections.ts";
import { advance, restartEntry } from "./sim.ts";
import { createSky } from "./state.ts";
import { readSkyText } from "./text.ts";
import { initTheme } from "./theme.ts";
import type { Sky } from "./types.ts";

export function boot(): void {
	const dom = getDom();
	const ctx = dom.canvas.getContext("2d");
	if (!ctx) return;
	const text = readSkyText();
	const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
	const routes = readSkyRoutes();
	// A section URL boots already zoomed in: no entry glide (owner ruling, docs/DECISIONS.md)
	const initial = resolveRoute(routes, new URL(location.href)) ?? {
		path: normalizePath(location.pathname),
		body: null,
		entry: null,
		plainSphere: false,
	};
	const inSection = initial.body !== null;
	const sky = createSky({
		reduceMotion,
		coarse: matchMedia(PHONE_TOUCH_QUERY).matches,
		entry: !reduceMotion && !inSection,
	});
	initTheme(sky, dom, () => layout(sky, dom));

	// Layout (grid, slip, knockouts, landing band, panel and object fits) is measured again whenever the
	// page geometry can change: resize, orientation change, fonts arriving (the first set and any later ones),
	// and theme changes (initTheme above, since the toggle label changes width)
	resize(sky, dom, ctx);
	document.fonts?.ready.then(() => resize(sky, dom, ctx));
	document.fonts?.addEventListener("loadingdone", () => layout(sky, dom));
	addEventListener("resize", () => resize(sky, dom, ctx));
	addEventListener("orientationchange", () => resize(sky, dom, ctx));

	// built after the bodies, in a fixed random-number order (see objects/index.ts)
	const objs = createObjects();

	let hintShown: boolean | null = null;
	let cometHintShown = false;
	let last = performance.now();
	// The loop stops while the tab is hidden and restarts from "now" when it shows again (spec section 11)
	let running = false;
	const frame = (now: number) => {
		if (document.hidden) {
			running = false;
			return;
		}
		const raw = advance(sky, (now - last) / 1000);
		last = now;
		updateCamera(sky, raw);
		// reduced motion: the object turns only when dragged
		if (!sky.dragging && !sky.reduceMotion) sky.rotY += raw * AUTO_ROTATE_SPEED;
		const { w, h } = sky.view;
		ctx.clearRect(0, 0, w, h);
		drawGrid(ctx, sky);
		drawComets(ctx, sky);
		drawBodies(ctx, sky, text.bodies);
		drawAim(ctx, sky);
		drawObject(ctx, sky, objs, raw);
		// idle hint: after a few seconds on the landing view with no pointer movement. Not under reduced motion,
		// where comets are off and the hint (which offers one) would be wrong.
		// The comet hint takes its place once the visitor has come back from a section, at least 20 s after
		// arriving, without throwing a comet. Never on phones, and not under reduced motion (comets are off).
		const comet =
			!sky.reduceMotion &&
			!sky.coarse &&
			!sky.thrown &&
			sky.returned &&
			sky.t > COMET_HINT_DELAY &&
			sky.mode === "land";
		const show =
			!comet && !sky.reduceMotion && !sky.hasMoved && sky.t > HINT_DELAY && sky.mode === "land";
		if (show !== hintShown) {
			hintShown = show;
			dom.hint.style.opacity = show ? "1" : "0";
		}
		if (comet !== cometHintShown) {
			cometHintShown = comet;
			dom.cometHint.style.opacity = comet ? "1" : "0";
		}
		requestAnimationFrame(frame);
	};
	const start = () => {
		if (running || document.hidden) return;
		running = true;
		last = performance.now();
		requestAnimationFrame(frame);
	};
	document.addEventListener("visibilitychange", start);
	start();
	// the name slip and nav fade in (CSS transitions on body.ready); a section page is served already ready
	if (!inSection) setTimeout(() => document.body.classList.add("ready"), READY_DELAY_MS);

	initInput(sky, dom, text);
	const sections = createSections(sky, dom, objs);
	createRouter(dom, sections, routes, initial);
	if (inSection) {
		sections.open(initial, { panel: true, instant: true });
		snapCamera(sky);
	}
	initMenu(dom);
	// The fly-in plays every time the landing page is entered: a load or reload already starts with it, and a
	// page the browser restores from its back-forward cache (Back from another site) replays it. Not when
	// returning from a section in place, and not under reduced motion.
	addEventListener("pageshow", (e) => {
		if (!e.persisted || sky.mode !== "land" || sky.reduceMotion) return;
		restartEntry(sky);
		Object.assign(sky.cam, initialCamera());
	});
	exposeForTests(sky);
}

// Test-only: Playwright defines window.__skyTest before the page loads to read the simulation state.
// Visitors never have it, so nothing is exposed in normal use.
interface SkyTestHook {
	sky?: Sky;
	bodyScreen?: (id: string) => { x: number; y: number; r: number } | null;
	// Where the open section object sits (px) and how far clicks still count as on it (multiple of r)
	placement?: () => { x: number; y: number; r: number; ext: number };
}
function exposeForTests(sky: Sky): void {
	const hook = (window as unknown as { __skyTest?: SkyTestHook }).__skyTest;
	if (!hook) return;
	hook.sky = sky;
	hook.bodyScreen = (id) => {
		const b = sky.bodies.find((x) => x.def.id === id);
		return b ? bodyScreen(sky, b) : null;
	};
	hook.placement = () => ({ ...sectionPlacement(sky), ext: objectExtent(sky.animation) });
}
