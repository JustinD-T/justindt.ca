// Drawing the bodies: lit shading, plate-style ink rings, and the hover annotation (02-SPEC.md sections 5 and 7).
// Also the hover hit test, which shares the bodies' screen geometry.
import { HOVER_PAD_PX } from "../config/interaction.ts";
import {
	ANNOTATION_DESIGNATION_DY,
	ANNOTATION_DESIGNATION_SIZE,
	ANNOTATION_FLIP_MARGIN,
	ANNOTATION_NAME_ALPHA,
	ANNOTATION_NAME_DY,
	ANNOTATION_NAME_SIZE,
	ANNOTATION_TEXT_GAP,
	BODY_HIGHLIGHT_INNER,
	BODY_HIGHLIGHT_OFFSET,
	LEADER_ALPHA,
	LEADER_DIAGONAL,
	LEADER_START_X,
	LEADER_START_Y,
	LEADER_TAIL,
	LEADER_WIDTH,
	RING_ALPHA_HOVER,
	RING_ALPHA_IDLE,
	RING_END_GAP,
	RING_PAD_X,
	RING_PAD_Y,
	RING_ROTATION,
	RING_START,
	RING_WIDTH_HOVER,
	RING_WIDTH_IDLE,
} from "../config/render.ts";
import { mix } from "./color.ts";
import { bodyScreen } from "./projection.ts";
import type { Body, Sky } from "./types.ts";

const TAU = 2 * Math.PI;

// Hover label text for one body, from content via the #sky-text JSON
export interface BodyLabel {
	name: string;
	designation: string;
}
export type BodyLabels = Readonly<Record<string, BodyLabel>>;

export function drawBodies(ctx: CanvasRenderingContext2D, sky: Sky, labels: BodyLabels): void {
	const { col, highlightMix, inkStop, rimMix, shadeLight, shadeDark } = sky.paint;
	for (const b of sky.bodies) {
		const s = bodyScreen(sky, b);
		// bodies fade out as a section opens
		const alpha = 1 - sky.zoomT;
		if (alpha < 0.01) continue;
		const tint = col[b.def.ink];
		// lit from the upper left: a soft highlight, full ink, then a slightly darker rim
		const g = ctx.createRadialGradient(
			s.x - s.r * BODY_HIGHLIGHT_OFFSET,
			s.y - s.r * BODY_HIGHLIGHT_OFFSET,
			s.r * BODY_HIGHLIGHT_INNER,
			s.x,
			s.y,
			s.r,
		);
		g.addColorStop(0, `rgba(${mix(tint, shadeLight, highlightMix)},${alpha})`);
		g.addColorStop(inkStop, `rgba(${tint},${alpha})`);
		g.addColorStop(1, `rgba(${mix(tint, shadeDark, rimMix)},${alpha})`);
		ctx.fillStyle = g;
		ctx.beginPath();
		ctx.arc(s.x, s.y, s.r, 0, TAU);
		ctx.fill();
		// plate-style ink ring: always faint on research bodies, strong on the hovered body
		const hovered = b === sky.hovered;
		if (b.def.type === "research" || hovered) {
			ctx.strokeStyle = `rgba(${tint},${alpha * (hovered ? RING_ALPHA_HOVER : RING_ALPHA_IDLE)})`;
			ctx.lineWidth = hovered ? RING_WIDTH_HOVER : RING_WIDTH_IDLE;
			ctx.beginPath();
			ctx.ellipse(
				s.x,
				s.y,
				s.r + RING_PAD_X,
				s.r + RING_PAD_Y,
				RING_ROTATION,
				RING_START,
				TAU - RING_END_GAP,
			);
			ctx.stroke();
		}
		if (hovered && sky.mode === "land") {
			const label = labels[b.def.id];
			if (label) annotate(ctx, sky, s, tint, label);
		}
	}
}

// Leader line up and out from the body, then the designation in its ink and the name beneath
function annotate(
	ctx: CanvasRenderingContext2D,
	sky: Sky,
	s: { x: number; y: number; r: number },
	tint: string,
	label: BodyLabel,
): void {
	// flip to the left near the right edge so the text stays on screen
	const flip = s.x > sky.view.w - ANNOTATION_FLIP_MARGIN;
	const dir = flip ? -1 : 1;
	const ax = s.x + dir * (s.r + LEADER_START_X);
	const ay = s.y - (s.r + LEADER_START_Y);
	const bx = ax + dir * LEADER_DIAGONAL;
	const by = ay - LEADER_DIAGONAL;
	ctx.lineWidth = LEADER_WIDTH;
	ctx.strokeStyle = `rgba(${tint},${LEADER_ALPHA})`;
	ctx.beginPath();
	ctx.moveTo(ax, ay);
	ctx.lineTo(bx, by);
	ctx.lineTo(bx + dir * LEADER_TAIL, by);
	ctx.stroke();
	ctx.textAlign = flip ? "right" : "left";
	ctx.textBaseline = "middle";
	const tx = bx + dir * ANNOTATION_TEXT_GAP;
	ctx.fillStyle = `rgba(${tint},1)`;
	ctx.font = `${ANNOTATION_DESIGNATION_SIZE}px ${sky.paint.fontDisplay}`;
	ctx.fillText(label.designation, tx, by + ANNOTATION_DESIGNATION_DY);
	ctx.fillStyle = `rgba(${sky.paint.col.ink},${ANNOTATION_NAME_ALPHA})`;
	ctx.font = `${ANNOTATION_NAME_SIZE}px ${sky.paint.fontText}`;
	ctx.fillText(label.name, tx, by + ANNOTATION_NAME_DY);
}

// Nearest body within its screen radius plus the hover padding, or null
export function bodyAt(sky: Sky, px: number, py: number): Body | null {
	let best: Body | null = null;
	let bd = Infinity;
	for (const b of sky.bodies) {
		const s = bodyScreen(sky, b);
		const d = Math.hypot(px - s.x, py - s.y);
		if (d < s.r + HOVER_PAD_PX && d < bd) {
			bd = d;
			best = b;
		}
	}
	return best;
}
