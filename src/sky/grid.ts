// The gravity-deformed grid: cell sizing, name-slip snapping, landing fit, and drawing (02-SPEC.md section 2).
// The sizing functions are pure so they can be unit-tested; layout.ts applies them to the DOM.
import {
	BAND_GAP,
	GRID_CELL_PHONE,
	GRID_CELL_WIDE,
	GRID_MIN_COLUMNS,
	GRID_ROWS_ABOVE,
	GRID_ROWS_EXTRA,
	GRID_SAMPLES_PER_CELL,
	KNOCKOUT_PAD_X,
	KNOCKOUT_PAD_Y,
	LANDING_FIT_RADIUS,
	LANDING_HEIGHT_FRACTION,
	LANDING_WIDTH_FRACTION,
	PHONE_MAX_WIDTH,
	SHORT_MAX_HEIGHT,
	SLIP_NAV_GAP,
	SLIP_SNAP_SLACK,
} from "../config/layout.ts";
import { COS_T } from "../config/physics.ts";
import {
	GRID_ALPHA,
	GRID_EDGE_ALPHA,
	GRID_FADE_RADIUS,
	GRID_LINE_WIDTH,
	GRID_ZOOM_FADE,
} from "../config/render.ts";
import { project, zAt } from "./projection.ts";
import type { Grid, Sky, Vec2 } from "./types.ts";

// Square cells sized so a whole number of columns spans the width; rows are centred and run past the edges
export function gridFor(w: number, h: number): Grid {
	const n = Math.max(
		GRID_MIN_COLUMNS,
		Math.round(w / (w > PHONE_MAX_WIDTH ? GRID_CELL_WIDE : GRID_CELL_PHONE)),
	);
	const c = w / n;
	const off = (h % c) / 2;
	return { n, c, off, y0: off - GRID_ROWS_ABOVE * c, rows: Math.ceil((h - off) / c) + GRID_ROWS_EXTRA };
}

// Slip width: whole cells covering its natural width, ending at least SLIP_NAV_GAP before the nav (px)
export function snapSlipWidth(naturalWidth: number, c: number, navLeft: number): number {
	let k = Math.ceil(naturalWidth / c);
	k = Math.min(k, Math.floor((navLeft - SLIP_NAV_GAP) / c));
	return k * c;
}

// Slip height: the first horizontal grid line at or below the content's bottom minus the slack (px)
export function snapSlipHeight(grid: Grid, contentBottom: number): number {
	let yb = grid.off;
	const need = contentBottom - SLIP_SNAP_SLACK;
	while (yb < need) yb += grid.c;
	return yb;
}

// Landing camera: centre of the band between the slip and the footer, scaled so the outer orbit fits
export function landingFit(
	w: number,
	slipBottom: number,
	footerTop: number,
): { landOx: number; landOy: number; baseS: number } {
	const top0 = slipBottom + BAND_GAP;
	const bottom0 = footerTop - BAND_GAP;
	return {
		landOx: w / 2,
		landOy: (top0 + bottom0) / 2,
		baseS:
			Math.min(w * LANDING_WIDTH_FRACTION, ((bottom0 - top0) * LANDING_HEIGHT_FRACTION) / COS_T) /
			LANDING_FIT_RADIUS,
	};
}

// A grid point fixed at a landing-screen position, mapped onto the plane so it dents and zooms with the system
function gridPoint(sky: Sky, sx: number, sy: number): Vec2 {
	const { baseS, landOx, landOy } = sky.view;
	const wx = (sx - landOx) / baseS;
	const wy = (sy - landOy) / (baseS * COS_T);
	return project(sky, wx, wy, zAt(sky, wx, wy));
}

export function drawGrid(ctx: CanvasRenderingContext2D, sky: Sky): void {
	const G = sky.view.grid;
	if (!G) return;
	const { w: W, h: H } = sky.view;
	const col = sky.paint.col.grid;
	const g = ctx.createRadialGradient(W / 2, H / 2, 0, W / 2, H / 2, Math.hypot(W, H) * GRID_FADE_RADIUS);
	const a = GRID_ALPHA * (1 - sky.zoomT * GRID_ZOOM_FADE);
	g.addColorStop(0, `rgba(${col},${a})`);
	g.addColorStop(1, `rgba(${col},${a * GRID_EDGE_ALPHA})`);
	ctx.strokeStyle = g;
	ctx.lineWidth = GRID_LINE_WIDTH;
	// knock out a padded box around each text link (even-odd clip), so lines never cross header or footer text
	ctx.save();
	ctx.beginPath();
	ctx.rect(0, 0, W, H);
	// the footer is hidden in a section on phones and short landscape screens
	const hideFooter = sky.mode === "zoom" && (W <= PHONE_MAX_WIDTH || H <= SHORT_MAX_HEIGHT);
	for (const k of sky.view.knock) {
		if (k.footer && hideFooter) continue;
		ctx.rect(
			k.left - KNOCKOUT_PAD_X,
			k.top - KNOCKOUT_PAD_Y,
			k.width + 2 * KNOCKOUT_PAD_X,
			k.height + 2 * KNOCKOUT_PAD_Y,
		);
	}
	ctx.clip("evenodd");
	ctx.beginPath();
	const sub = GRID_SAMPLES_PER_CELL;
	const seg = G.c / sub;
	for (let j = 0; j <= G.rows; j++) {
		const sy = G.y0 + j * G.c;
		for (let k = 0; k <= G.n * sub; k++) {
			const p = gridPoint(sky, k * seg, sy);
			if (k) ctx.lineTo(p[0], p[1]);
			else ctx.moveTo(p[0], p[1]);
		}
	}
	for (let i = 0; i <= G.n; i++) {
		const sx = i * G.c;
		for (let k = 0; k <= G.rows * sub; k++) {
			const p = gridPoint(sky, sx, G.y0 + k * seg);
			if (k) ctx.lineTo(p[0], p[1]);
			else ctx.moveTo(p[0], p[1]);
		}
	}
	ctx.stroke();
	ctx.restore();
}
