// The generated link-preview image and icons (npm run og) are in public/ at the sizes the page tags promise.
import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { PREVIEW_HEIGHT, PREVIEW_WIDTH } from "../../src/lib/seo.ts";

// Width and height from a PNG's IHDR chunk
function pngSize(file: string): [number, number] {
	const b = readFileSync(file);
	expect(b.subarray(1, 4).toString("latin1")).toBe("PNG");
	return [b.readUInt32BE(16), b.readUInt32BE(20)];
}

describe("generated images", () => {
	it("public/og.png is the 1200×630 link preview", () => {
		expect(pngSize("public/og.png")).toEqual([PREVIEW_WIDTH, PREVIEW_HEIGHT]);
	});

	it("the touch icon is 180×180 and favicon.ico holds one 32×32 PNG", () => {
		expect(pngSize("public/apple-touch-icon.png")).toEqual([180, 180]);
		const ico = readFileSync("public/favicon.ico");
		expect([ico.readUInt16LE(2), ico.readUInt16LE(4), ico[6], ico[7]]).toEqual([1, 1, 32, 32]);
		expect(ico.subarray(23, 26).toString("latin1")).toBe("PNG");
	});
});
