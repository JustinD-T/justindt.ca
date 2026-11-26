// Unfinished items (docs/03-CONTENT.md "To be added"): link and file fields set to TBA, local files that do
// not exist in public/, and unchecked lines in content/to-be-added.md. Plain Node (no Astro), so the site
// build and `npm run tba` share one definition of "pending".
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { join } from "node:path";
import { parse } from "yaml";

export const TBA = "TBA";

export interface PendingItem {
	// Content file, relative to the repo root
	file: string;
	// Field path inside the file, e.g. footer_links[1].url
	field: string;
	value: string;
	reason: "TBA" | "missing file";
}

// True when a local path (starting with /) points at a file in public/
export function publicFileExists(root: string, path: string): boolean {
	const clean = decodeURI(path.split(/[?#]/)[0]!);
	return existsSync(join(root, "public", clean));
}

// Why a link or file value cannot be used yet, or null when it is ready
export function pendingReason(root: string, value: string | undefined | null): PendingItem["reason"] | null {
	if (value === TBA) return "TBA";
	if (value && value.startsWith("/") && !value.startsWith("//") && !publicFileExists(root, value))
		return "missing file";
	return null;
}

function frontmatter(path: string): Record<string, unknown> {
	const text = readFileSync(path, "utf8");
	const m = /^---\r?\n([\s\S]*?)\r?\n---/.exec(text);
	return m ? ((parse(m[1]!) as Record<string, unknown>) ?? {}) : {};
}

// Every TBA value and missing file across content/, in a stable order
export function findPending(root: string): PendingItem[] {
	const out: PendingItem[] = [];
	const check = (file: string, field: string, value: unknown) => {
		if (typeof value !== "string") return;
		const reason = pendingReason(root, value.trim());
		if (reason) out.push({ file, field, value: value.trim(), reason });
	};
	const site = frontmatter(join(root, "content/site.md"));
	check("content/site.md", "site_url", site.site_url);
	check("content/site.md", "footer_photography_url", site.footer_photography_url);
	(site.footer_links as { url?: unknown }[] | undefined)?.forEach((l, i) =>
		check("content/site.md", `footer_links[${i}].url`, l?.url),
	);
	const sections = [
		"about.md",
		"cv.md",
		...readdirSync(join(root, "content/research")).map((f) => `research/${f}`),
	];
	for (const name of sections.filter((n) => n.endsWith(".md"))) {
		const file = `content/${name}`;
		const fm = frontmatter(join(root, file));
		if ("pdf" in fm) check(file, "pdf", fm.pdf);
		check(file, "figure.image", (fm.figure as { image?: unknown } | undefined)?.image);
	}
	return out;
}

// Unchecked "- [ ]" lines in content/to-be-added.md, with their section heading
export function openToDos(root: string): { section: string; item: string }[] {
	const out: { section: string; item: string }[] = [];
	let section = "";
	for (const line of readFileSync(join(root, "content/to-be-added.md"), "utf8").split(/\r?\n/)) {
		const h = /^##\s+(.*)/.exec(line);
		if (h) section = h[1]!.trim();
		const item = /^\s*-\s+\[ \]\s+(.*)/.exec(line);
		if (item) out.push({ section, item: item[1]!.trim() });
	}
	return out;
}

export function formatPending(items: PendingItem[]): string {
	return items.map((p) => `  ${p.file} → ${p.field}: ${p.value} (${p.reason})`).join("\n");
}
