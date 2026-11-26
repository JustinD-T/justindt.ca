// Loading reference/orbit-prototype.html offline. Its Google Fonts requests are answered with the same
// @fontsource files the port self-hosts, so both builds render identical glyphs without network access.
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { dirname, join, resolve } from "node:path";
import { pathToFileURL } from "node:url";
import type { Page } from "@playwright/test";

const require = createRequire(import.meta.url);
const FONT_HOST = "https://fonts.gstatic.com/fontsource";

// The six faces the prototype requests from Google Fonts
const FACES = [
	["old-standard-tt", "400"],
	["old-standard-tt", "700"],
	["old-standard-tt", "400-italic"],
	["libre-franklin", "400"],
	["libre-franklin", "500"],
	["libre-franklin", "600"],
] as const;

function packageDir(family: string): string {
	return dirname(require.resolve(`@fontsource/${family}/package.json`));
}

function googleCss(): string {
	return FACES.map(([family, face]) =>
		readFileSync(join(packageDir(family), `${face}.css`), "utf8").replace(
			/url\(\.\/files\//g,
			`url(${FONT_HOST}/${family}/`,
		),
	).join("\n");
}

export const PROTOTYPE_URL = pathToFileURL(resolve("reference/orbit-prototype.html")).href;

export async function routePrototypeFonts(page: Page): Promise<void> {
	const css = googleCss();
	await page.route("https://fonts.googleapis.com/**", (route) =>
		route.fulfill({ status: 200, contentType: "text/css", body: css }),
	);
	await page.route(`${FONT_HOST}/**`, (route) => {
		const [family, file] = route
			.request()
			.url()
			.slice(FONT_HOST.length + 1)
			.split("/");
		const body = readFileSync(join(packageDir(family!), "files", file!));
		return route.fulfill({
			status: 200,
			contentType: file!.endsWith(".woff2") ? "font/woff2" : "font/woff",
			body,
			headers: { "access-control-allow-origin": "*" },
		});
	});
}
