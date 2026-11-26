// Finds hard-coded display text in .astro component templates (M3.5, CLAUDE.md rule 3): literal text between
// tags (also inside {…} expressions) and literal values of user-visible attributes. Punctuation on its own is
// allowed (for example the "." after a run-in heading). Script and style bodies are not templates.
import { parse } from "@astrojs/compiler-rs";

export interface TextProblem {
	line: number;
	text: string;
	kind: "text" | "attribute";
}

// Attributes a visitor or a screen reader perceives
const VISIBLE_ATTRIBUTES = new Set([
	"aria-label",
	"alt",
	"title",
	"placeholder",
	"aria-description",
	"aria-roledescription",
]);
// Letters or digits in any script: that is words, not layout punctuation
const WORDY = /[\p{L}\p{N}]/u;

interface Node {
	type?: string;
	start?: number;
	[key: string]: unknown;
}

function elementName(n: Node): string {
	const opening = n.openingElement as { name?: { name?: string } } | undefined;
	return opening?.name?.name ?? "";
}

export function findLiteralText(source: string): TextProblem[] {
	const result = parse(source) as unknown as { ast: Node };
	const problems: TextProblem[] = [];
	const lineOf = (pos: number | undefined) => source.slice(0, pos ?? 0).split("\n").length;
	const walk = (n: unknown): void => {
		if (!n || typeof n !== "object") return;
		if (Array.isArray(n)) return n.forEach(walk);
		const node = n as Node;
		if (node.type === "AstroFrontmatter") return;
		if (node.type === "JSXElement" && ["script", "style"].includes(elementName(node))) return;
		if (node.type === "JSXText" && typeof node.value === "string" && WORDY.test(node.value)) {
			problems.push({ line: lineOf(node.start), text: node.value.trim(), kind: "text" });
		}
		if (node.type === "JSXAttribute") {
			const name = (node.name as { name?: string })?.name ?? "";
			const value = node.value as { type?: string; value?: unknown } | null;
			if (
				VISIBLE_ATTRIBUTES.has(name) &&
				value?.type === "Literal" &&
				typeof value.value === "string" &&
				WORDY.test(value.value)
			) {
				problems.push({
					line: lineOf(node.start),
					text: `${name}="${value.value}"`,
					kind: "attribute",
				});
			}
		}
		for (const [k, v] of Object.entries(node)) if (k !== "type") walk(v);
	};
	walk(result.ast);
	return problems;
}
