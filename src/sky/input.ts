// Pointer, touch switch, and keyboard input (02-SPEC.md section 5).
// On the landing view a hovering mouse (or a held finger) is a mass, dragging across empty space aims a comet,
// and clicking a body opens it. In a section, dragging rotates the object and a click off it returns.
import { AIM_START_PX, ROTATE_PER_PX, TAP_MAX_PX, THROW_MIN_PX } from "../config/interaction.ts";
import { PHONE_TOUCH_QUERY } from "../config/layout.ts";
import { bodyAt } from "./bodies-draw.ts";
import { objectRadius } from "./camera.ts";
import { spawnComet } from "./comets.ts";
import type { SkyDom } from "./dom.ts";
import { closeMenu } from "./menu.ts";
import { objectExtent } from "./objects/index.ts";
import { project, zAt } from "./projection.ts";
import { goBody, goHome } from "./router.ts";
import type { SkyText } from "./text.ts";
import type { Sky, TouchMode } from "./types.ts";

export function initInput(sky: Sky, dom: SkyDom, text: SkyText): void {
	const cvs = dom.canvas;
	const { cursor } = sky;

	addEventListener("pointermove", (e) => {
		cursor.sx = e.clientX;
		cursor.sy = e.clientY;
		cursor.touch = e.pointerType !== "mouse";
		const down = sky.down;
		if (down) {
			const moved = Math.hypot(e.clientX - down.x, e.clientY - down.y);
			if (sky.mode === "zoom" && sky.dragging) {
				sky.rotY += (e.clientX - down.lx) * ROTATE_PER_PX;
				sky.rotX += (e.clientY - down.ly) * ROTATE_PER_PX;
			} else if (
				sky.mode === "land" &&
				// reduced motion: no comets, so dragging never aims (02-SPEC.md section 11)
				!sky.reduceMotion &&
				!down.body &&
				moved > AIM_START_PX &&
				(down.mouse || !sky.coarse || sky.touchMode === "throw")
			) {
				down.aiming = true;
				cursor.active = false;
			}
			down.lx = e.clientX;
			down.ly = e.clientY;
		}
		if (e.target === cvs) {
			sky.hasMoved = true;
			const aiming = !!down?.aiming;
			if (!aiming) {
				cursor.active =
					sky.mode === "land" &&
					(e.pointerType === "mouse" || (!!down && (!sky.coarse || sky.touchMode === "pull")));
			}
			sky.hovered = sky.mode === "land" && !aiming ? bodyAt(sky, e.clientX, e.clientY) : null;
			cvs.style.cursor = sky.hovered
				? "pointer"
				: aiming || sky.dragging
					? "grabbing"
					: sky.mode === "zoom"
						? "grab"
						: "crosshair";
		} else if (!down) {
			cursor.active = false;
			sky.hovered = null;
		}
	});

	cvs.addEventListener("pointerdown", (e) => {
		sky.down = {
			x: e.clientX,
			y: e.clientY,
			lx: e.clientX,
			ly: e.clientY,
			body: sky.mode === "land" ? bodyAt(sky, e.clientX, e.clientY) : null,
			aiming: false,
			mouse: e.pointerType === "mouse",
		};
		if (sky.mode === "zoom") sky.dragging = true;
		try {
			cvs.setPointerCapture(e.pointerId);
		} catch {
			// capture can fail for synthetic events; dragging still works within the canvas
		}
		if (e.pointerType !== "mouse" && sky.mode === "land") {
			cursor.sx = e.clientX;
			cursor.sy = e.clientY;
			cursor.touch = true;
			cursor.active = !sky.coarse || sky.touchMode === "pull";
			sky.hasMoved = true;
		}
	});

	// A cancelled touch (taken over by the browser or OS) still throws the comet from its last position
	const endPointer = (e: PointerEvent) => {
		const down = sky.down;
		if (down) {
			const cancel = e.type === "pointercancel";
			const ex = cancel ? down.lx : e.clientX;
			const ey = cancel ? down.ly : e.clientY;
			const moved = Math.hypot(ex - down.x, ey - down.y);
			if (sky.mode === "land") {
				if (down.aiming && moved > THROW_MIN_PX) spawnComet(sky, down.x, down.y, ex, ey);
				else if (moved < TAP_MAX_PX && down.body && !cancel) goBody(down.body.def.id);
			} else if (sky.mode === "zoom" && moved < TAP_MAX_PX && !cancel && sky.sel) {
				const sel = sky.sel;
				const C = project(sky, sel.x, sel.y, zAt(sky, sel.x, sel.y));
				if (Math.hypot(ex - C[0], ey - C[1]) > objectRadius(sky) * objectExtent(sky.animation))
					goHome();
			}
		}
		sky.dragging = false;
		sky.down = null;
		if (e.pointerType !== "mouse") {
			cursor.active = false;
			sky.hovered = null;
		}
	};
	addEventListener("pointerup", endPointer);
	addEventListener("pointercancel", endPointer);
	document.addEventListener("pointerleave", () => {
		cursor.active = false;
		sky.hovered = null;
	});

	// Escape closes the menu and, in a section, returns to the landing view
	addEventListener("keydown", (e) => {
		if (e.key !== "Escape") return;
		closeMenu(dom);
		if (sky.mode === "zoom") goHome();
	});

	initTouchSwitch(sky, dom, text);
}

// Phones only: a held finger either pulls the system (Gravity) or aims a comet (Comet).
// Whether this is a phone can change (a phone rotated past 760 px wide), so it is tracked, not read once.
function initTouchSwitch(sky: Sky, dom: SkyDom, text: SkyText): void {
	const buttons = [...dom.touchSwitch.querySelectorAll<HTMLButtonElement>("button[data-mode]")];
	const hint = () => {
		const h = text.hints;
		dom.hint.textContent = !sky.coarse
			? h.desktop
			: sky.touchMode === "pull"
				? h.touchPull
				: h.touchThrow;
	};
	const set = (m: TouchMode) => {
		sky.touchMode = m;
		for (const b of buttons) b.setAttribute("aria-pressed", String(b.dataset.mode === m));
		hint();
	};
	for (const b of buttons)
		b.addEventListener("click", () => set(b.dataset.mode === "throw" ? "throw" : "pull"));
	set("pull");
	const phone = matchMedia(PHONE_TOUCH_QUERY);
	phone.addEventListener("change", () => {
		sky.coarse = phone.matches;
		hint();
	});
}
