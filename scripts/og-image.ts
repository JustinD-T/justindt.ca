// npm run og: renders the link-preview image and the raster icons from the built site (run after npm run build).
// - public/og.png (1200×630): the landing view in the default dark mode, after the entry glide and before the
//   idle hint, with the same seeded randomness and frozen clock as the parity tests, so reruns are identical.
// - public/apple-touch-icon.png (180×180) and public/favicon.ico (32×32): public/favicon.svg rendered on the
//   page background (iOS shows transparent icons on black) and on transparency.
// Run it again after changing colours, the name, or the tagline. dist/ is served by a small local server, so
// it never clashes with an astro preview that is already running.
import { createReadStream, existsSync, readFileSync, statSync, writeFileSync } from "node:fs";
import { createServer } from "node:http";
import type { AddressInfo } from "node:net";
import { extname, join, normalize } from "node:path";
import { fileURLToPath } from "node:url";
import { chromium } from "@playwright/test";
import { PREVIEW_HEIGHT, PREVIEW_WIDTH } from "../src/lib/seo.ts";
import { advance, freeze, settleLayout, stillCss } from "../tests/e2e/support/freeze.ts";
import type { Tokens } from "./lib/tokens.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const dist = join(root, "dist");
const pub = join(root, "public");
// Simulated time on the landing view before the shot: the glide has settled, the idle hint (6 s) is not up (ms)
const LANDING_MS = 5000;
// Icon sizes (px)
const TOUCH_ICON = 180;
const FAVICON = 32;

const TYPES: Record<string, string> = {
	".html": "text/html; charset=utf-8",
	".js": "text/javascript",
	".css": "text/css",
	".svg": "image/svg+xml",
	".png": "image/png",
	".woff2": "font/woff2",
	".woff": "font/woff",
	".xml": "application/xml",
	".txt": "text/plain",
};

if (!existsSync(join(dist, "index.html"))) {
	console.error("og: dist/ is missing; run npm run build first (npm run og does both)");
	process.exit(1);
}

// dist/ as the site: /about → about.html, / → index.html
const server = createServer((req, res) => {
	let path = normalize(decodeURIComponent(new URL(req.url ?? "/", "http://x").pathname));
	if (path.endsWith("/") || path.endsWith("\\")) path += "index.html";
	let file = join(dist, path);
	if (!extname(file)) file += ".html";
	if (!file.startsWith(dist) || !existsSync(file) || !statSync(file).isFile()) {
		res.writeHead(404).end();
		return;
	}
	res.writeHead(200, { "Content-Type": TYPES[extname(file)] ?? "application/octet-stream" });
	createReadStream(file).pipe(res);
});
await new Promise<void>((ok) => server.listen(0, "127.0.0.1", ok));
const base = `http://127.0.0.1:${(server.address() as AddressInfo).port}`;

const browser = await chromium.launch();
try {
	// the landing view
	const ctx = await browser.newContext({
		viewport: { width: PREVIEW_WIDTH, height: PREVIEW_HEIGHT },
		deviceScaleFactor: 1,
		reducedMotion: "no-preference",
	});
	const page = await ctx.newPage();
	await freeze(page);
	await page.goto(base + "/");
	await stillCss(page);
	await settleLayout(page);
	await advance(page, LANDING_MS);
	writeFileSync(join(pub, "og.png"), await page.screenshot({ type: "png" }));
	await ctx.close();
	console.log(`og: wrote public/og.png (${PREVIEW_WIDTH}×${PREVIEW_HEIGHT})`);

	// the icons, from the token-built favicon.svg
	const tokens = JSON.parse(readFileSync(join(root, "design/tokens.json"), "utf8")) as Tokens;
	const darkBg = tokens.palettes[tokens.activePalette]!.dark.bg!;
	const svg = readFileSync(join(pub, "favicon.svg"), "utf8");
	const icon = async (size: number, scheme: "light" | "dark", background: string) => {
		const c = await browser.newContext({
			viewport: { width: size, height: size },
			deviceScaleFactor: 1,
			colorScheme: scheme,
		});
		const p = await c.newPage();
		const src = "data:image/svg+xml;base64," + Buffer.from(svg).toString("base64");
		await p.setContent(
			`<body style="margin:0;background:${background}"><img src="${src}" width="${size}" height="${size}" style="display:block"></body>`,
		);
		await p.locator("img").evaluate((img: HTMLImageElement) => img.decode());
		const png = await p.screenshot({ type: "png", omitBackground: background === "transparent" });
		await c.close();
		return png;
	};
	writeFileSync(join(pub, "apple-touch-icon.png"), await icon(TOUCH_ICON, "dark", darkBg));
	console.log(`og: wrote public/apple-touch-icon.png (${TOUCH_ICON}×${TOUCH_ICON})`);
	writeFileSync(join(pub, "favicon.ico"), ico(await icon(FAVICON, "light", "transparent"), FAVICON));
	console.log(`og: wrote public/favicon.ico (${FAVICON}×${FAVICON})`);
} finally {
	await browser.close();
	server.close();
}

// An .ico file holding one PNG image (supported by every browser that still asks for favicon.ico)
function ico(png: Buffer, size: number): Buffer {
	const head = Buffer.alloc(22);
	head.writeUInt16LE(0, 0); // reserved
	head.writeUInt16LE(1, 2); // type: icon
	head.writeUInt16LE(1, 4); // one image
	head.writeUInt8(size, 6); // width
	head.writeUInt8(size, 7); // height
	head.writeUInt8(0, 8); // no palette
	head.writeUInt8(0, 9); // reserved
	head.writeUInt16LE(1, 10); // colour planes
	head.writeUInt16LE(32, 12); // bits per pixel
	head.writeUInt32LE(png.length, 14); // image size
	head.writeUInt32LE(22, 18); // image offset
	return Buffer.concat([head, png]);
}
