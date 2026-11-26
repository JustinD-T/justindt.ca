// Measures the page and lays out the canvas: grid cells, the name slip snapped to grid lines, the landing
// camera band, and the grid knockouts (02-SPEC.md section 2). Runs on resize and after fonts load, never per frame.
import {
	MAX_DPR,
	PHONE_MAX_WIDTH,
	SLIP_PAD_BOTTOM,
	SLIP_PAD_RIGHT_PHONE,
	SLIP_PAD_RIGHT_WIDE,
} from "../config/layout.ts";
import type { SkyDom } from "./dom.ts";
import { gridFor, landingFit, snapSlipHeight, snapSlipWidth } from "./grid.ts";
import type { Knockout, Sky } from "./types.ts";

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

	// The slip hangs from the top-left corner; negative margins cancel the header padding so its left and
	// top edges sit on the viewport edge, while matching padding keeps the name on the footer's text margin.
	const hs = getComputedStyle(dom.header);
	const padL = parseFloat(hs.paddingLeft);
	const padT = parseFloat(hs.paddingTop);
	const slip = dom.slip;
	Object.assign(slip.style, {
		width: "auto",
		height: "auto",
		marginLeft: -padL + "px",
		marginTop: -padT + "px",
		paddingLeft: padL + "px",
		paddingTop: padT + "px",
		paddingRight: (v.w > PHONE_MAX_WIDTH ? SLIP_PAD_RIGHT_WIDE : SLIP_PAD_RIGHT_PHONE) + "px",
		paddingBottom: SLIP_PAD_BOTTOM + "px",
		maxWidth: "",
	});
	const width = snapSlipWidth(
		slip.getBoundingClientRect().width,
		grid.c,
		dom.nav.getBoundingClientRect().left,
	);
	slip.style.maxWidth = "none";
	slip.style.width = width + "px";
	slip.style.height = snapSlipHeight(grid, slip.getBoundingClientRect().bottom) + "px";
	const slipBottom = slip.getBoundingClientRect().bottom;

	// The landing band ends above the footer, or above the phone touch switch when that is higher
	let limit = dom.footer.getBoundingClientRect().top;
	if (getComputedStyle(dom.touchSwitch).display !== "none") {
		limit = Math.min(limit, dom.touchSwitch.getBoundingClientRect().top);
	}
	Object.assign(v, landingFit(v.w, slipBottom, limit));
	v.knock = measureKnockouts();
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
