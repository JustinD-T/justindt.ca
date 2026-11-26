// Dark-by-default theme with a footer toggle remembered in localStorage (02-SPEC.md section 9),
// and reading the palette from CSS custom properties whenever the mode changes.
import type { SkyDom } from "./dom.ts";
import { BODIES } from "../config/bodies.ts";
import type { ColorRole, Sky } from "./types.ts";

// localStorage key for the visitor's choice (spec 9)
export const THEME_STORAGE_KEY = "orbit-theme";

type ThemeMode = "dark" | "light";

// The base roles plus every body's ink from src/config/bodies.ts, so adding a body needs no edit here
const ROLES: readonly ColorRole[] = ["ink", "grid", "panel", ...new Set(BODIES.map((b) => b.ink))];

function readStored(): ThemeMode | null {
	try {
		const v = localStorage.getItem(THEME_STORAGE_KEY);
		return v === "dark" || v === "light" ? v : null;
	} catch {
		return null;
	}
}

function store(mode: ThemeMode): void {
	try {
		localStorage.setItem(THEME_STORAGE_KEY, mode);
	} catch {
		// storage blocked (private mode, sandbox): the choice lasts for this page only
	}
}

// Read colours (r, g, b triplets) and shading numbers from the CSS custom properties of the current mode
export function readPaint(sky: Sky): void {
	const cs = getComputedStyle(document.documentElement);
	const num = (name: string) => parseFloat(cs.getPropertyValue(name));
	const p = sky.paint;
	for (const k of ROLES) p.col[k] = cs.getPropertyValue("--" + k).trim();
	p.light = document.documentElement.classList.contains("mode-light");
	p.highlightMix = num("--body-highlight-mix");
	p.inkStop = num("--body-ink-stop");
	p.rimMix = num("--body-rim-mix");
	p.lightObjectInkMix = num("--light-object-ink-mix");
	p.shadeLight = cs.getPropertyValue("--shade-toward-light").trim();
	p.shadeDark = cs.getPropertyValue("--shade-toward-dark").trim();
	p.fontDisplay = cs.getPropertyValue("--font-display").trim();
	p.fontText = cs.getPropertyValue("--font-text").trim();
}

// Apply the stored choice (dark when none; the inline head script in Base.astro already did this before
// first paint), wire the toggle, and keep the canvas palette in sync. The toggle's label switches in CSS.
export function initTheme(sky: Sky, dom: SkyDom, onChange: () => void): void {
	let chosen = readStored();
	const apply = () => {
		const mode: ThemeMode = chosen ?? "dark";
		const root = document.documentElement;
		root.classList.toggle("mode-dark", mode === "dark");
		root.classList.toggle("mode-light", mode === "light");
		readPaint(sky);
	};
	apply();
	dom.themeButton.addEventListener("click", () => {
		chosen = document.documentElement.classList.contains("mode-dark") ? "light" : "dark";
		store(chosen);
		apply();
		// the label's width changed, so the grid knockouts need re-measuring
		onChange();
	});
}
