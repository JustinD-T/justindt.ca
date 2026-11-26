import { describe, expect, it } from "vitest";
import { imageSize, sizeOf } from "../../src/lib/image-size.ts";

const bytes = (...parts: (number[] | string)[]) =>
	Buffer.concat(parts.map((p) => (typeof p === "string" ? Buffer.from(p, "latin1") : Buffer.from(p))));
const u16le = (n: number) => [n & 255, n >> 8];
const u16be = (n: number) => [n >> 8, n & 255];
const u24le = (n: number) => [n & 255, (n >> 8) & 255, n >> 16];

describe("imageSize", () => {
	it("reads a PNG (the generated link preview)", () => {
		expect(imageSize("public/og.png")).toEqual({ width: 1200, height: 630 });
	});

	it("reads a JPEG past its APP segments to the frame header", () => {
		const app0 = [0xff, 0xe0, ...u16be(16), ...new Array(14).fill(0)];
		const sof0 = [
			0xff,
			0xc0,
			...u16be(17),
			8,
			...u16be(1080),
			...u16be(1440),
			3,
			...new Array(9).fill(0),
		];
		expect(sizeOf(bytes([0xff, 0xd8], app0, sof0))).toEqual({ width: 1440, height: 1080 });
	});

	it("reads GIF and the three WebP flavours", () => {
		expect(sizeOf(bytes("GIF89a", u16le(400), u16le(300)))).toEqual({ width: 400, height: 300 });
		const riff = (chunk: string, body: number[]) =>
			bytes("RIFF", [0, 0, 0, 0], "WEBP", chunk, [0, 0, 0, 0], body, new Array(16).fill(0));
		expect(sizeOf(riff("VP8X", [0, 0, 0, 0, ...u24le(799), ...u24le(599)]))).toEqual({
			width: 800,
			height: 600,
		});
		const vp8l = (799 & 0x3fff) | ((599 & 0x3fff) << 14);
		expect(
			sizeOf(
				riff("VP8L", [0x2f, vp8l & 255, (vp8l >> 8) & 255, (vp8l >> 16) & 255, (vp8l >>> 24) & 255]),
			),
		).toEqual({ width: 800, height: 600 });
		expect(sizeOf(riff("VP8 ", [0, 0, 0, 0x9d, 0x01, 0x2a, ...u16le(640), ...u16le(480)]))).toEqual({
			width: 640,
			height: 480,
		});
	});

	it("gives undefined for unknown formats and missing files", () => {
		expect(sizeOf(bytes("not an image at all, just text"))).toBeUndefined();
		expect(imageSize("public/nothing-here.png")).toBeUndefined();
	});
});
