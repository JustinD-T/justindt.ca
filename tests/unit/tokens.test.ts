import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { buildTokensCss, hexToTriplet, validateTokens, type Tokens } from "../../scripts/lib/tokens.ts";
import { BODIES } from "../../src/config/bodies.ts";

const read = (): Tokens =>
	JSON.parse(readFileSync(new URL("../../design/tokens.json", import.meta.url), "utf8"));
const INKS = [...new Set(BODIES.map((b) => b.ink))];

describe("design/tokens.json", () => {
	it("is valid for every ink used in src/config/bodies.ts", () => {
		expect(validateTokens(read(), INKS)).toEqual([]);
	});

	it("names an active palette that exists", () => {
		const t = read();
		expect(Object.keys(t.palettes)).toContain(t.activePalette);
	});
});

describe("token CSS generator", () => {
	it("converts hex to r, g, b triplets", () => {
		expect(hexToTriplet("#2c1320")).toBe("44, 19, 32");
		expect(hexToTriplet("#fff")).toBe("255, 255, 255");
	});

	it("puts light values on :root and html.mode-light, dark values on html.mode-dark", () => {
		const css = buildTokensCss(read(), INKS);
		const [light, dark] = css.split("html.mode-dark");
		expect(light).toMatch(/:root,\s*html\.mode-light \{/);
		expect(light).toContain("--ink: 44, 19, 32;");
		expect(light).toContain("--body-highlight-mix: 0.2;");
		expect(dark).toContain("--ink: 216, 218, 232;");
		expect(dark).toContain("--body-highlight-mix: 0.42;");
		for (const v of ["--body-ink-stop: 0.55;", "--body-rim-mix: 0.22;", "--light-object-ink-mix: 0.6;"]) {
			expect(light).toContain(v);
		}
		for (const ink of INKS) {
			expect(light).toContain(`--${ink}: `);
			expect(dark).toContain(`--${ink}: `);
		}
	});

	it("matches the prototype's palette exactly (violet)", () => {
		const css = buildTokensCss(read(), INKS);
		// spot checks against reference/orbit-prototype.html's CSS variables
		expect(css).toContain("--bg: 167, 173, 198;");
		expect(css).toContain("--panel: 60, 34, 52;");
		expect(css).toContain("--wmg: 224, 152, 188;");
		expect(css).toContain("--delft: 72, 124, 132;");
	});

	it("follows activePalette", () => {
		const t = { ...read(), activePalette: "baltic" };
		expect(buildTokensCss(t, INKS)).toContain("--bg: 180, 196, 174;");
	});

	it("fails with a message naming the palette, mode and role", () => {
		const t = read();
		delete t.palettes.violet!.dark.pha;
		t.palettes.violet!.light.ink = "purple";
		const errors = validateTokens(t, INKS);
		expect(errors).toContain("palettes.violet.dark.pha is missing");
		expect(errors).toContain('palettes.violet.light.ink is "purple", not a #rrggbb colour');
		expect(() => buildTokensCss(t, INKS)).toThrow(/palettes\.violet\.dark\.pha is missing/);
	});

	it("rejects an unknown active palette and requires an ink for a new body", () => {
		expect(validateTokens({ ...read(), activePalette: "teal" }, INKS)[0]).toMatch(
			/not one of the palettes/,
		);
		expect(validateTokens(read(), [...INKS, "nrc"])).toContain("palettes.violet.light.nrc is missing");
	});
});
