// Finds colour literals in source text (M2.3). Every colour must come from design/tokens.json through the
// generated CSS variables, so src/ may only refer to colours as var(--role) or "r, g, b" read from them.

export interface ColorProblem {
	line: number;
	text: string;
	reason: string;
}

// CSS named colours (CSS Color 4), lower case. transparent and currentcolor are allowed: they carry no colour.
const NAMED = new Set(
	(
		"aliceblue antiquewhite aqua aquamarine azure beige bisque black blanchedalmond blue blueviolet brown " +
		"burlywood cadetblue chartreuse chocolate coral cornflowerblue cornsilk crimson cyan darkblue darkcyan " +
		"darkgoldenrod darkgray darkgreen darkgrey darkkhaki darkmagenta darkolivegreen darkorange darkorchid " +
		"darkred darksalmon darkseagreen darkslateblue darkslategray darkslategrey darkturquoise darkviolet " +
		"deeppink deepskyblue dimgray dimgrey dodgerblue firebrick floralwhite forestgreen fuchsia gainsboro " +
		"ghostwhite gold goldenrod gray green greenyellow grey honeydew hotpink indianred indigo ivory khaki " +
		"lavender lavenderblush lawngreen lemonchiffon lightblue lightcoral lightcyan lightgoldenrodyellow " +
		"lightgray lightgreen lightgrey lightpink lightsalmon lightseagreen lightskyblue lightslategray " +
		"lightslategrey lightsteelblue lightyellow lime limegreen linen magenta maroon mediumaquamarine mediumblue " +
		"mediumorchid mediumpurple mediumseagreen mediumslateblue mediumspringgreen mediumturquoise " +
		"mediumvioletred midnightblue mintcream mistyrose moccasin navajowhite navy oldlace olive olivedrab orange " +
		"orangered orchid palegoldenrod palegreen paleturquoise palevioletred papayawhip peachpuff peru pink plum " +
		"powderblue purple rebeccapurple red rosybrown royalblue saddlebrown salmon sandybrown seagreen seashell " +
		"sienna silver skyblue slateblue slategray slategrey snow springgreen steelblue tan teal thistle tomato " +
		"turquoise violet wheat white whitesmoke yellow yellowgreen"
	).split(" "),
);

const HEX = /(?<![\w&-])#(?:[0-9a-f]{3,4}|[0-9a-f]{6}|[0-9a-f]{8})(?![\w-])/i;
// A colour function whose first argument is not a variable or a template substitution
const FUNC = /\b(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\(\s*(?!var\(|\$\{)/i;
// A raw "r, g, b" string literal
const TRIPLET = /["'`]\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*["'`]/;
// CSS declaration "property: value"
const DECL = /([a-z-]+)\s*:\s*([^;{}]+)/gi;
// Canvas or DOM style assignments in script: ctx.fillStyle = "red", el.style.color = "red"
const SCRIPT_STYLE =
	/\b(?:fillStyle|strokeStyle|shadowColor|color|background|backgroundColor|borderColor|outlineColor)\s*[:=]\s*["'`]\s*([a-z]+)\s*["'`]/gi;

function namedIn(value: string): string | null {
	for (const word of value.toLowerCase().match(/[a-z]+/g) ?? []) if (NAMED.has(word)) return word;
	return null;
}

function cssProblems(css: string): string[] {
	const out: string[] = [];
	for (const m of css.matchAll(DECL)) {
		const prop = m[1]!.toLowerCase();
		const value = m[2]!;
		// only tokens.css may define colour variables; a hand-written triplet variable is a colour literal
		if (prop.startsWith("--")) {
			if (/^\s*\d{1,3}\s*,\s*\d{1,3}\s*,\s*\d{1,3}\s*$/.test(value))
				out.push(`colour variable ${prop}`);
			continue;
		}
		// font stacks are not colours (a family could share a word with a colour name)
		if (prop === "font-family" || prop === "font") continue;
		const word = namedIn(value);
		if (word) out.push(`named colour "${word}" in ${prop}`);
	}
	return out;
}

// kind: "css" for stylesheets, "script" for .ts, "astro" for components (script plus inline style attributes)
export function findColorProblems(source: string, kind: "css" | "script" | "astro"): ColorProblem[] {
	const problems: ColorProblem[] = [];
	// blank out comments but keep line numbers
	const text = source
		.replace(/\/\*[\s\S]*?\*\//g, (c) => c.replace(/[^\n]/g, " "))
		.replace(/<!--[\s\S]*?-->/g, (c) => c.replace(/[^\n]/g, " "));
	const lines = text.split("\n");
	lines.forEach((raw, i) => {
		const line = kind === "css" ? raw : raw.replace(/(^|[^:])\/\/.*$/, "$1");
		const add = (reason: string) =>
			problems.push({ line: i + 1, text: source.split("\n")[i]!.trim(), reason });
		if (HEX.test(line)) add("hex colour");
		if (FUNC.test(line)) add("colour function with literal values");
		if (kind !== "css" && TRIPLET.test(line)) add("raw r, g, b triplet");
		if (kind === "css") for (const r of cssProblems(line)) add(r);
		else {
			for (const m of line.matchAll(SCRIPT_STYLE))
				if (NAMED.has(m[1]!.toLowerCase())) add(`named colour "${m[1]}"`);
			if (kind === "astro")
				for (const m of line.matchAll(/style=["'{`]+([^"'}`]*)/g))
					for (const r of cssProblems(m[1]!)) add(r);
		}
	});
	return problems;
}
