import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildFaviconSvg } from "../../scripts/lib/favicon.ts";
import { hexToTriplet, type Tokens } from "../../scripts/lib/tokens.ts";

const tokens = JSON.parse(readFileSync("design/tokens.json", "utf8")) as Tokens;
const rgb = (hex: string) => `rgb(${hexToTriplet(hex).replace(/\s/g, "")})`;

describe("favicon", () => {
	it("is the central body in its ink, with light and dark colours from the active palette", () => {
		const svg = buildFaviconSvg(tokens, "about");
		const p = tokens.palettes[tokens.activePalette]!;
		expect(svg).toContain(`.b{stop-color:${rgb(p.light.about!)}}`);
		expect(svg).toContain(`@media (prefers-color-scheme:dark){`);
		expect(svg.split("@media")[1]).toContain(`.b{stop-color:${rgb(p.dark.about!)}}`);
		expect(svg).toContain(`offset="${tokens.bodyShading.inkStop}"`);
	});

	it("names the palette and role when a colour is missing", () => {
		expect(() => buildFaviconSvg(tokens, "nope")).toThrow(/has no "nope"/);
	});
});
