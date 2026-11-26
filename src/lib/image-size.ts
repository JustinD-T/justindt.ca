// Width and height of an image file, read from its header at build time, so figures can carry width and
// height attributes (the browser reserves the right box before the image loads). PNG, JPEG, GIF and WebP;
// anything else gives undefined and the figure simply goes without the attributes.
import { readFileSync } from "node:fs";

export interface Size {
	width: number;
	height: number;
}

export function imageSize(file: string): Size | undefined {
	let b: Buffer;
	try {
		b = readFileSync(file);
	} catch {
		return undefined;
	}
	return sizeOf(b);
}

export function sizeOf(b: Buffer): Size | undefined {
	// PNG: signature, then the IHDR chunk holds width and height
	if (b.length >= 24 && b.readUInt32BE(0) === 0x89504e47)
		return { width: b.readUInt32BE(16), height: b.readUInt32BE(20) };
	// GIF: logical screen size, little-endian
	if (b.length >= 10 && b.toString("latin1", 0, 3) === "GIF")
		return { width: b.readUInt16LE(6), height: b.readUInt16LE(8) };
	// WebP: RIFF container with a VP8, VP8L or VP8X chunk
	if (b.length >= 30 && b.toString("latin1", 0, 4) === "RIFF" && b.toString("latin1", 8, 12) === "WEBP") {
		const kind = b.toString("latin1", 12, 16);
		if (kind === "VP8 ")
			return { width: b.readUInt16LE(26) & 0x3fff, height: b.readUInt16LE(28) & 0x3fff };
		if (kind === "VP8L") {
			const v = b.readUInt32LE(21);
			return { width: (v & 0x3fff) + 1, height: ((v >> 14) & 0x3fff) + 1 };
		}
		if (kind === "VP8X") return { width: b.readUIntLE(24, 3) + 1, height: b.readUIntLE(27, 3) + 1 };
	}
	// JPEG: walk the segments to the first start-of-frame marker
	if (b.length >= 4 && b[0] === 0xff && b[1] === 0xd8) {
		let i = 2;
		while (i + 9 < b.length) {
			if (b[i] !== 0xff) return undefined;
			const marker = b[i + 1]!;
			// SOF0–SOF15, except DHT (C4), JPG (C8) and DAC (CC), carry the frame size
			if (marker >= 0xc0 && marker <= 0xcf && marker !== 0xc4 && marker !== 0xc8 && marker !== 0xcc)
				return { width: b.readUInt16BE(i + 7), height: b.readUInt16BE(i + 5) };
			i += 2 + b.readUInt16BE(i + 2);
		}
	}
	return undefined;
}
