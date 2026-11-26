// npm run text-lint (part of npm run check): fails if an .astro component in src/ contains hard-coded display
// text. Every visible word must come from content/ through props or src/lib/content.ts (CLAUDE.md rule 3).
import { readdirSync, readFileSync } from "node:fs";
import { join, relative } from "node:path";
import { fileURLToPath } from "node:url";
import { findLiteralText } from "./lib/astro-text.ts";

const root = fileURLToPath(new URL("..", import.meta.url));

function* astroFiles(dir: string): Generator<string> {
	for (const e of readdirSync(dir, { withFileTypes: true })) {
		const p = join(dir, e.name);
		if (e.isDirectory()) yield* astroFiles(p);
		else if (e.name.endsWith(".astro")) yield p;
	}
}

let count = 0;
for (const file of astroFiles(join(root, "src"))) {
	for (const p of findLiteralText(readFileSync(file, "utf8"))) {
		count++;
		console.error(`${relative(root, file)}:${p.line}: hard-coded ${p.kind}: ${p.text}`);
	}
}
if (count) {
	console.error(
		`\n${count} hard-coded string(s) in components. Put the text in content/ and pass it in as a prop.`,
	);
	process.exit(1);
}
console.log("text-lint: no hard-coded text in .astro components");
