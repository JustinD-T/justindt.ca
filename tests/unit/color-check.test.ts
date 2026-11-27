import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findColorProblems } from "../../scripts/lib/color-check.ts";

const reasons = (src: string, kind: "css" | "script" | "astro") =>
	findColorProblems(src, kind).map((p) => p.reason);

describe("colour literal check", () => {
	it("flags literal colours in CSS", () => {
		expect(reasons("a { color: #2c1320; }", "css")).toEqual(["hex colour"]);
		expect(reasons("a { color: #fff; }", "css")).toEqual(["hex colour"]);
		expect(reasons("a { background: rgb(44, 19, 32); }", "css")).toEqual([
			"colour function with literal values",
		]);
		expect(reasons("a { color: hsl(10 20% 30%); }", "css")).toEqual([
			"colour function with literal values",
		]);
		expect(reasons("a { border-bottom: 1px solid white; }", "css")).toEqual([
			'named colour "white" in border-bottom',
		]);
		expect(reasons(":root { --ink: 44, 19, 32; }", "css")).toEqual(["colour variable --ink"]);
	});

	it("allows token variables, ids, and non-colour keywords in CSS", () => {
		const ok = [
			"#panel { background: rgba(var(--panel), 0.86); }",
			"#site-header { color: rgb(var(--ink)); }",
			"a { color: inherit; background: transparent; border-color: currentColor; }",
			"html.mode-dark { color-scheme: dark; }",
			"a { font-family: var(--font-display); white-space: nowrap; }",
			"/* old: color: #2c1320 */ a { color: rgb(var(--ink)); }",
			":root { --slip-bottom: 0px; }",
		];
		for (const css of ok) expect(reasons(css, "css"), css).toEqual([]);
	});

	it("flags literal colours in scripts and components", () => {
		expect(reasons('ctx.fillStyle = "#ff0000";', "script")).toEqual(["hex colour"]);
		expect(reasons("ctx.strokeStyle = 'red';", "script")).toEqual(['named colour "red"']);
		expect(reasons("ctx.fillStyle = `rgba(255, 0, 0, 0.5)`;", "script")).toEqual([
			"colour function with literal values",
		]);
		expect(reasons('const WHITE = "255,255,255";', "script")).toEqual(["raw r, g, b triplet"]);
		expect(reasons('<div style="color: tomato"></div>', "astro")).toEqual([
			'named colour "tomato" in color',
		]);
	});

	it("allows the patterns the canvas and components use", () => {
		const ok = [
			"ctx.fillStyle = `rgba(${tint},${alpha})`;",
			"const href = (id: string) => `#${id}`;",
			'location.hash = "#sky";',
			"<a href={item.href} style={`--c: var(--${item.ink})`}>",
			'// ctx.fillStyle = "red" (a comment)',
			'el.style.opacity = show ? "1" : "0";',
		];
		for (const s of ok) expect(reasons(s, s.startsWith("<") ? "astro" : "script"), s).toEqual([]);
	});

	it("would have caught the M1 temporary palette", () => {
		// src/styles/temp-colors.css as it was in commit 852cca7, kept as a fixture so the test needs no git history
		// (CI checks out only the latest commit)
		const old = readFileSync("tests/fixtures/m1-temp-colors.css", "utf8");
		expect(findColorProblems(old, "css").length).toBeGreaterThanOrEqual(22);
	});
});
