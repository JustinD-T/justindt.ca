// npm run tba: everything still to be added, in one report.
//   1. link and file fields set to TBA, and local files that do not exist in public/ (shown as "Coming soon")
//   2. unchecked items in content/to-be-added.md
//   3. external links that do not answer (warnings only: a slow third-party site never fails anything)
// TBA_STRICT=1 npm run tba exits with an error while anything in (1) remains; that is the launch gate.
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { parse } from "yaml";
import { findPending, formatPending, openToDos } from "../src/lib/pending.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const strict = process.env.TBA_STRICT === "1";
const offline = process.argv.includes("--offline");

const pending = findPending(root);
const todos = openToDos(root);

console.log('\nPending values and files (rendered as "Coming soon"):');
console.log(pending.length ? formatPending(pending) : "  none");

console.log("\nUnchecked items in content/to-be-added.md:");
let section = "";
for (const t of todos) {
	if (t.section !== section) console.log(`  ${(section = t.section)}`);
	console.log(`    - ${t.item}`);
}
if (!todos.length) console.log("  none");

// External links from site.md, checked with a short timeout
async function checkExternal(): Promise<void> {
	const fm = /^---\r?\n([\s\S]*?)\r?\n---/.exec(readFileSync(join(root, "content/site.md"), "utf8"));
	const site = (fm ? parse(fm[1]!) : {}) as {
		footer_photography_url?: string;
		footer_links?: { url?: string }[];
	};
	const urls = [site.footer_photography_url, ...(site.footer_links ?? []).map((l) => l.url)].filter(
		(u): u is string => typeof u === "string" && /^https?:\/\//.test(u),
	);
	console.log("\nExternal links (warnings only):");
	for (const url of urls) {
		try {
			const res = await fetch(url, {
				method: "GET",
				redirect: "follow",
				signal: AbortSignal.timeout(8000),
			});
			// LinkedIn and similar sites refuse automated requests (999, 403); that is not a broken link
			const note = res.ok
				? "ok"
				: res.status === 999 || res.status === 403
					? `refuses automated checks (${res.status})`
					: `WARNING: HTTP ${res.status}`;
			console.log(`  ${url}: ${note}`);
		} catch (e) {
			console.log(`  ${url}: WARNING: no answer (${(e as Error).name})`);
		}
	}
}

if (!offline) await checkExternal();

if (strict && pending.length) {
	console.error(
		`\nTBA_STRICT: ${pending.length} item(s) still pending. Fill them in, or launch knowingly without TBA_STRICT.`,
	);
	process.exit(1);
}
console.log("");
