import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { afterAll, describe, expect, it } from "vitest";
import { findPending, openToDos, pendingReason } from "../../src/lib/pending.ts";

// A tiny site in a temporary folder: one real file in public/, one missing, one TBA link
const root = mkdtempSync(join(tmpdir(), "orbit-pending-"));
const write = (path: string, text: string) => {
	mkdirSync(join(root, path, ".."), { recursive: true });
	writeFileSync(join(root, path), text);
};
write("public/images/real.jpg", "x");
write(
	"content/site.md",
	"---\nfooter_photography_url: TBA\nfooter_links:\n  - label: Email\n    url: mailto:a@b.c\n  - label: Site\n    url: /files/missing.pdf\n---\n",
);
write("content/about.md", "---\nfigure:\n  image: /images/real.jpg\n  caption: A\n---\n");
write("content/cv.md", "---\npdf: TBA\nfigure:\n  image:\n  caption: B\n---\n");
write("content/research/x.md", "---\nfigure:\n  image: /images/typo.jpg\n  caption: C\n---\n");
write(
	"content/to-be-added.md",
	"## Files\n\n- [ ] CV PDF\n- [x] Done thing\n\n## Launch\n\n- [ ] Domain name\n",
);

afterAll(() => rmSync(root, { recursive: true, force: true }));

describe("pending items", () => {
	it("classifies values: TBA, missing local file, or ready", () => {
		expect(pendingReason(root, "TBA")).toBe("TBA");
		expect(pendingReason(root, "/images/typo.jpg")).toBe("missing file");
		expect(pendingReason(root, "/images/real.jpg")).toBeNull();
		expect(pendingReason(root, "https://example.com")).toBeNull();
		expect(pendingReason(root, "mailto:a@b.c")).toBeNull();
		expect(pendingReason(root, undefined)).toBeNull();
	});

	it("finds every TBA value and missing file with its file and field", () => {
		expect(findPending(root)).toEqual([
			{ file: "content/site.md", field: "footer_photography_url", value: "TBA", reason: "TBA" },
			{
				file: "content/site.md",
				field: "footer_links[1].url",
				value: "/files/missing.pdf",
				reason: "missing file",
			},
			{ file: "content/cv.md", field: "pdf", value: "TBA", reason: "TBA" },
			{
				file: "content/research/x.md",
				field: "figure.image",
				value: "/images/typo.jpg",
				reason: "missing file",
			},
		]);
	});

	it("lists only unchecked to-be-added items, with their section", () => {
		expect(openToDos(root)).toEqual([
			{ section: "Files", item: "CV PDF" },
			{ section: "Launch", item: "Domain name" },
		]);
	});
});
