// npm run tokens: design/tokens.json → src/styles/tokens.css and public/favicon.svg (the central body in its ink).
// Runs automatically before dev, build and check.
// Fails with a message naming the palette, mode and role if anything is missing or malformed.
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { BODIES } from "../src/config/bodies.ts";
import { buildFaviconSvg } from "./lib/favicon.ts";
import { buildTokensCss, type Tokens } from "./lib/tokens.ts";

const root = fileURLToPath(new URL("..", import.meta.url));
const tokens = JSON.parse(readFileSync(root + "design/tokens.json", "utf8")) as Tokens;
// every body ink in src/config/bodies.ts must have a colour in both modes
const inkRoles = [...new Set(BODIES.map((b) => b.ink))];
try {
	const css = buildTokensCss(tokens, inkRoles);
	writeFileSync(root + "src/styles/tokens.css", css);
	console.log(`tokens: wrote src/styles/tokens.css from palette "${tokens.activePalette}"`);
	const central = BODIES.find((b) => b.orbitRadius === 0) ?? BODIES[0]!;
	mkdirSync(root + "public", { recursive: true });
	writeFileSync(root + "public/favicon.svg", buildFaviconSvg(tokens, central.ink));
	console.log("tokens: wrote public/favicon.svg");
} catch (e) {
	console.error((e as Error).message);
	process.exit(1);
}
