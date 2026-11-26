// Measures the page and lays out the canvas: grid cells, the name slip snapped to grid lines, the landing
// camera band, the grid knockouts (02-SPEC.md section 2), and the responsive fits from docs/DECISIONS.md
// (L1 phone header band, L2 wrapping tagline, L3 panel below the slip, L4 object band).
// Runs on resize, after fonts load, and when a section opens; never per frame.
import {
	MAX_DPR,
	OBJECT_BAND_GAP,
	PANEL_SLIP_GAP,
	PHONE_MAX_WIDTH,
	SLIP_PAD_BOTTOM,
	SHORT_MAX_HEIGHT,
	SLIP_PAD_RIGHT_WIDE,
} from "../config/layout.ts";
import type { SkyDom } from "./dom.ts";
import { gridFor, landingFit, snapSlipHeight, snapSlipWidth } from "./grid.ts";
import type { Grid, Knockout, Sky } from "./types.ts";

// Resize the canvas backing store to the viewport and device pixel ratio, then lay out
export function resize(sky: Sky, dom: SkyDom, ctx: CanvasRenderingContext2D): void {
	const v = sky.view;
	v.w = innerWidth;
	v.h = innerHeight;
	v.dpr = Math.min(devicePixelRatio || 1, MAX_DPR);
	dom.canvas.width = v.w * v.dpr;
	dom.canvas.height = v.h * v.dpr;
	ctx.setTransform(v.dpr, 0, 0, v.dpr, 0, 0);
	layout(sky, dom);
}

export function layout(sky: Sky, dom: SkyDom): void {
	const v = sky.view;
	const grid = gridFor(v.w, v.h);
	v.grid = grid;
	const phone = v.w <= PHONE_MAX_WIDTH;
	const slip = phone ? layoutBand(dom, grid) : layoutSlip(dom, grid);
	document.documentElement.style.setProperty("--slip-bottom", slip.bottom + "px");

	// The landing band ends above the footer, or above the phone touch switch when that is higher
	const footerTop = dom.footer.getBoundingClientRect().top;
	let limit = footerTop;
	if (getComputedStyle(dom.touchSwitch).display !== "none") {
		limit = Math.min(limit, dom.touchSwitch.getBoundingClientRect().top);
	}
	Object.assign(v, landingFit(v.w, slip.bottom, limit));
	if (!phone) placePanel(dom, slip);
	measureObjectBand(sky, dom);
	v.knock = measureKnockouts();
}

// Wide screens (prototype): the slip hangs from the top-left corner beside the nav. Negative margins cancel
// the header padding so its left and top edges sit on the viewport edge, while matching padding keeps the
// name on the footer's text margin. Width and height snap to whole grid cells.
function layoutSlip(dom: SkyDom, grid: Grid): DOMRect {
	dom.header.style.height = "";
	const hs = getComputedStyle(dom.header);
	const padL = parseFloat(hs.paddingLeft);
	const padT = parseFloat(hs.paddingTop);
	const slip = dom.slip;
	slip.classList.remove("fit");
	Object.assign(slip.style, {
		width: "auto",
		height: "auto",
		marginLeft: -padL + "px",
		marginTop: -padT + "px",
		paddingLeft: padL + "px",
		paddingTop: padT + "px",
		paddingRight: SLIP_PAD_RIGHT_WIDE + "px",
		paddingBottom: SLIP_PAD_BOTTOM + "px",
		maxWidth: "",
	});
	const natural = slip.getBoundingClientRect().width;
	const width = snapSlipWidth(natural, grid.c, dom.nav.getBoundingClientRect().left);
	// L2: capped short of the nav, the tagline wraps inside the slip instead of spilling out
	if (width < natural) slip.classList.add("fit");
	slip.style.maxWidth = "none";
	slip.style.width = width + "px";
	slip.style.height = snapSlipHeight(grid, slip.getBoundingClientRect().bottom) + "px";
	return slip.getBoundingClientRect();
}

// Phones (L1): the whole header is the slip, a full-width band whose bottom snaps to a grid line
function layoutBand(dom: SkyDom, grid: Grid): DOMRect {
	const slip = dom.slip;
	slip.classList.remove("fit");
	slip.removeAttribute("style");
	dom.header.style.height = "auto";
	dom.header.style.height = snapSlipHeight(grid, dom.header.getBoundingClientRect().bottom) + "px";
	return dom.header.getBoundingClientRect();
}

// L3: where the slip reaches past the panel's left edge, start the panel below the slip
function placePanel(dom: SkyDom, slip: DOMRect): void {
	const p = dom.panel;
	p.style.removeProperty("--panel-top");
	p.style.removeProperty("--panel-shift");
	// offsetLeft/offsetTop ignore the opening transform
	const top = p.offsetTop;
	const want = slip.bottom + PANEL_SLIP_GAP;
	if (slip.right > p.offsetLeft && want > top) {
		p.style.setProperty("--panel-top", want + "px");
		p.style.setProperty("--panel-shift", want - top + "px");
	}
}

// L4: the band the section object must stay within. Below the slip; above the footer on wide screens,
// or above the bottom sheet on phones (measured with the open section's content in place).
export function measureObjectBand(sky: Sky, dom: SkyDom): void {
	const v = sky.view;
	const top =
		v.w <= PHONE_MAX_WIDTH
			? dom.header.getBoundingClientRect().bottom
			: dom.slip.getBoundingClientRect().bottom;
	const bottom =
		v.w <= PHONE_MAX_WIDTH
			? dom.panel.offsetTop
			: v.h <= SHORT_MAX_HEIGHT
				? v.h // L9: the footer is hidden in a section
				: dom.footer.getBoundingClientRect().top;
	v.objTop = top + OBJECT_BAND_GAP;
	v.objBottom = bottom - OBJECT_BAND_GAP;
}

// Padded boxes around every element marked data-grid-knockout, so grid lines never cross their text
function measureKnockouts(): Knockout[] {
	const out: Knockout[] = [];
	for (const el of document.querySelectorAll<HTMLElement>("[data-grid-knockout]")) {
		const r = el.getBoundingClientRect();
		if (r.width <= 0) continue;
		out.push({
			left: r.left,
			top: r.top,
			width: r.width,
			height: r.height,
			footer: !!el.closest("footer"),
		});
	}
	return out;
}
