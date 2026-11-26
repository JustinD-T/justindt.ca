// The only display text the canvas app uses, read from the <script type="application/json" id="sky-text"> tag
// that the layout writes from content (03-CONTENT.md "Text in the canvas"). No display strings live in src/sky/.
import type { BodyLabels } from "./bodies-draw.ts";

export interface SkyText {
	// Hover label per body id
	bodies: BodyLabels;
	hints: {
		desktop: string;
		touchPull: string;
		touchThrow: string;
	};
	theme: {
		toLight: string;
		toDark: string;
	};
}

export function readSkyText(): SkyText {
	const el = document.getElementById("sky-text");
	if (!el?.textContent) throw new Error("sky: missing #sky-text JSON in the page");
	return JSON.parse(el.textContent) as SkyText;
}
