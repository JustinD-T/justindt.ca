import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";

// Smoke test: design/tokens.json parses, and the active palette defines every colour role in both modes.
const tokens = JSON.parse(readFileSync(new URL("../../design/tokens.json", import.meta.url), "utf8"));
const ROLES = ["bg", "ink", "grid", "about", "wmg", "submm", "delft", "pha", "cv", "log", "panel"];
const HEX = /^#[0-9a-f]{6}$/i;

describe("design/tokens.json", () => {
	it("names an active palette that exists", () => {
		expect(Object.keys(tokens.palettes)).toContain(tokens.activePalette);
	});

	for (const mode of ["light", "dark"]) {
		it(`defines every role as a 6-digit hex colour in ${mode} mode`, () => {
			const palette = tokens.palettes[tokens.activePalette][mode];
			for (const role of ROLES) expect(palette[role], role).toMatch(HEX);
		});
	}
});
