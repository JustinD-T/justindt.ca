// The favicon: the central body, shaded exactly as the canvas draws it (src/sky/bodies-draw.ts), in its ink
// from design/tokens.json. Light-mode colours by default and dark-mode colours when the visitor's system is
// dark, so it reads on either kind of browser tab. Pure function, unit-tested.
import { BODY_HIGHLIGHT_INNER, BODY_HIGHLIGHT_OFFSET } from "../../src/config/render.ts";
import { mix } from "../../src/sky/color.ts";
import { hexToTriplet, type Tokens } from "./tokens.ts";

// Size of the icon's drawing area and the disc's radius within it (SVG user units)
const VIEW = 64;
const RADIUS = 30;
// Shading endpoints, as in tokens.css: highlight toward white, rim toward black
const WHITE = "255,255,255";
const BLACK = "0,0,0";

export function buildFaviconSvg(t: Tokens, ink: string): string {
	const palette = t.palettes[t.activePalette];
	if (!palette) throw new Error(`design/tokens.json: no palette "${t.activePalette}"`);
	const s = t.bodyShading;
	const stops = (mode: "light" | "dark") => {
		const hex = palette[mode][ink];
		if (!hex) throw new Error(`design/tokens.json: palette "${t.activePalette}" ${mode} has no "${ink}"`);
		const tint = hexToTriplet(hex).replace(/\s/g, "");
		return {
			hi: mix(tint, WHITE, s.highlightMixToWhite[mode]),
			ink: tint,
			rim: mix(tint, BLACK, s.rimMixToBlack),
		};
	};
	const rule = (c: { hi: string; ink: string; rim: string }) =>
		`.a{stop-color:rgb(${c.hi})}.b{stop-color:rgb(${c.ink})}.c{stop-color:rgb(${c.rim})}`;
	// The canvas gradient runs from a small circle offset up and left of centre to the body's edge
	const f = 0.5 - 0.5 * BODY_HIGHLIGHT_OFFSET;
	return (
		`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${VIEW} ${VIEW}">` +
		`<style>${rule(stops("light"))}@media (prefers-color-scheme:dark){${rule(stops("dark"))}}</style>` +
		`<defs><radialGradient id="g" cx="0.5" cy="0.5" r="0.5" fx="${f}" fy="${f}" fr="${0.5 * BODY_HIGHLIGHT_INNER}">` +
		`<stop offset="0" class="a"/><stop offset="${s.inkStop}" class="b"/><stop offset="1" class="c"/>` +
		`</radialGradient></defs>` +
		`<circle cx="${VIEW / 2}" cy="${VIEW / 2}" r="${RADIUS}" fill="url(#g)"/></svg>\n`
	);
}
