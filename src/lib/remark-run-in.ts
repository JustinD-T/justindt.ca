// Markdown bodies in content/ (docs/03-CONTENT.md "Rendering rules"):
// - "## Heading" plus the paragraph after it becomes <p><span class="run">Heading.</span> paragraph text</p>
// - no other headings are rendered as headings (a heading with no paragraph after it becomes a run-in alone)
// - HTML comments (<!-- ... -->) are dropped, so they never reach the page
import type { Heading, Paragraph, PhrasingContent, Root, RootContent } from "mdast";

function runIn(heading: Heading): PhrasingContent {
	return {
		type: "emphasis",
		children: [...heading.children, { type: "text", value: "." }],
		// render as <span class="run">, not <em>
		data: { hName: "span", hProperties: { className: ["run"] } },
	};
}

export function remarkRunIn() {
	return (tree: Root) => {
		const out: RootContent[] = [];
		const nodes = tree.children.filter(
			(n) => !(n.type === "html" && /^\s*<!--[\s\S]*-->\s*$/.test(n.value)),
		);
		for (let i = 0; i < nodes.length; i++) {
			const node = nodes[i]!;
			if (node.type !== "heading") {
				out.push(node);
				continue;
			}
			const next = nodes[i + 1];
			if (next?.type === "paragraph") {
				const p: Paragraph = {
					...next,
					children: [runIn(node), { type: "text", value: " " }, ...next.children],
				};
				out.push(p);
				i++;
			} else {
				out.push({ type: "paragraph", children: [runIn(node)] });
			}
		}
		tree.children = out;
	};
}
