// npm run colors (part of npm run check): fails if a colour literal appears anywhere in src/ outside the
// generated src/styles/tokens.css. Colours belong in design/tokens.json (CLAUDE.md rule 4).
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { findColorProblems } from "./lib/color-check.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const src = join(root, "src");
const GENERATED = join(src, "styles", "tokens.css");

function* files(dir: string): Generator<string> {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name);
		if (e.isDirectory()) yield* files(p);
		else if (/\.(css|ts|astro)$/.test(e.name) && p !== GENERATED) yield p;
	}
}

let count = 0;
for (const file of files(src)) {
	const kind = file.endsWith(".css") ? "css" : file.endsWith(".astro") ? "astro" : "script";
	for (const p of findColorProblems(readFileSync(file, "utf8"), kind)) {
		count++;
		console.error(`${relative(root, file)}:${p.line}: ${p.reason}: ${p.text}`);
	}
}
if (count) {
	console.error(
		`\n${count} colour literal(s) in src/. Use a token variable (rgb(var(--role))) and define colours in design/tokens.json.`,
	);
	process.exit(1);
}
console.log("colors: no colour literals in src/ outside tokens.css");
