// Every string in content/ (frontmatter values and markdown body text), for the text-coverage test.
import { readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

const CONTENT = "content";
// Not rendered on the site
const SKIP = new Set(["README.md", "to-be-added.md"]);

function files(dir: string): string[] {
	return readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
		e.isDirectory()
			? files(join(dir, e.name))
			: e.name.endsWith(".md") && !SKIP.has(e.name)
				? [join(dir, e.name)]
				: [],
	);
}

function leaves(v: unknown, out: string[]): void {
	if (typeof v === "string" || typeof v === "number") out.push(String(v).trim());
	else if (Array.isArray(v)) v.forEach((x) => leaves(x, out));
	else if (v && typeof v === "object") Object.values(v).forEach((x) => leaves(x, out));
}

export function contentStrings(): string[] {
	const out: string[] = [];
	for (const file of files(CONTENT)) {
		const text = readFileSync(file, "utf8");
		const m = /^---\r?\n([\s\S]*?)\r?\n---\r?\n?([\s\S]*)$/.exec(text);
		if (!m) continue;
		leaves(parse(m[1]!), out);
		const body = m[2]!.replace(/<!--[\s\S]*?-->/g, "");
		for (const line of body.split(/\r?\n/)) {
			const t = markdownText(line.replace(/^#+\s*/, "")).trim();
			if (t) out.push(t);
		}
	}
	// longest first, so a long string is matched before any shorter string inside it
	return [...new Set(out.filter(Boolean).map(typography))].sort((a, b) => b.length - a.length);
}

// The visible text of one markdown line: links keep their words, emphasis markers (**bold**, *italic*, _italic_)
// disappear, and "--"/"---" become the dashes the renderer prints
function markdownText(line: string): string {
	return line
		.replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
		.replace(/\*\*(.+?)\*\*/g, "$1")
		.replace(/__(.+?)__/g, "$1")
		.replace(/\*(.+?)\*/g, "$1")
		.replace(/(^|[^\w])_(.+?)_(?=[^\w]|$)/g, "$1$2")
		.replace(/---/g, "—")
		.replace(/--/g, "–");
}

// The markdown renderer curls quotes in page text (I'm → I’m) and frontmatter values stay as typed, so quotes
// and the ellipsis are compared in one plain form on both sides
function typography(s: string): string {
	return s.replace(/[‘’]/g, "'").replace(/[“”]/g, '"').replace(/…/g, "...");
}

// Stands in for a matched content string while the rest of a line is checked (a visible symbol, never in content)
const MATCHED = "␟";
// Punctuation and spacing the layout adds between content strings (run-in full stops, "; " joins, etc.)
const GLUE = new RegExp(`^[\\s.,;:·|()–—${MATCHED}]*$`);

// True if the line is made only of content strings plus layout punctuation
export function covered(line: string, corpus: readonly string[]): boolean {
	let rest = typography(line).replace(/\s+/g, " ").trim();
	if (GLUE.test(rest)) return true;
	for (const s of corpus) {
		const norm = s.replace(/\s+/g, " ");
		if (norm && rest.includes(norm)) rest = rest.split(norm).join(MATCHED);
		if (GLUE.test(rest)) return true;
	}
	return GLUE.test(rest);
}
