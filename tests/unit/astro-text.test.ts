import { describe, expect, it } from "vitest";
import { findLiteralText } from "../../scripts/lib/astro-text.ts";

const texts = (src: string) => findLiteralText(src).map((p) => p.text);

describe("component literal-text lint", () => {
	it("flags text between tags, text inside expressions, and visible attributes", () => {
		expect(texts("<p>Hello</p>")).toEqual(["Hello"]);
		expect(texts("---\nconst a = 1;\n---\n<p>{a && <b>World</b>}</p>")).toEqual(["World"]);
		expect(texts('<img src="/a.jpg" alt="A photo" />')).toEqual(['alt="A photo"']);
		expect(texts('<nav aria-label="Sections"></nav>')).toEqual(['aria-label="Sections"']);
		expect(texts('<span title="Soon">x</span>')).toEqual(['title="Soon"', "x"]);
	});

	it("allows props, punctuation, code, styles, and non-visible attributes", () => {
		const ok = [
			"---\nconst { label } = Astro.props;\nconst greeting = 'not template text';\n---\n<p>{label}</p>",
			'<p><span class="run">{h}.</span> {t}</p>',
			'<a class="t-about" href="#about" data-grid-knockout>{label}</a>',
			'<script>const s = "code, not text";</script>',
			"<style>p { content: 'x'; }</style>",
			'<button type="button" aria-expanded="false" aria-haspopup="true">{l}</button>',
		];
		for (const src of ok) expect(texts(src), src).toEqual([]);
	});
});
