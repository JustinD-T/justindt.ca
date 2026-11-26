import { expect, test } from "@playwright/test";

// The six self-hosted faces from 01-BRIEF.md / M0.4
const FACES = [
	{ family: "Old Standard TT", weight: "400", style: "normal" },
	{ family: "Old Standard TT", weight: "700", style: "normal" },
	{ family: "Old Standard TT", weight: "400", style: "italic" },
	{ family: "Libre Franklin", weight: "400", style: "normal" },
	{ family: "Libre Franklin", weight: "500", style: "normal" },
	{ family: "Libre Franklin", weight: "600", style: "normal" },
];

test("landing page builds, serves, and loads only self-hosted fonts", async ({ page, baseURL }) => {
	const fontRequests: string[] = [];
	page.on("request", (req) => {
		if (req.resourceType() === "font" || /fonts\.(googleapis|gstatic)\.com/.test(req.url())) {
			fontRequests.push(req.url());
		}
	});

	const response = await page.goto("/");
	expect(response?.status()).toBe(200);
	await expect(page).toHaveTitle(/\S/);

	// Load each face and require an @font-face with that exact weight and style to have loaded.
	// (Browsers fall back to the nearest weight, so "some face loaded" would hide a missing weight.)
	const missing = await page.evaluate(async (faces) => {
		const out: string[] = [];
		for (const f of faces) {
			const matched = await document.fonts.load(`${f.style} ${f.weight} 16px "${f.family}"`, "Aa");
			const exact = matched.some(
				(face) => face.status === "loaded" && face.weight === f.weight && face.style === f.style,
			);
			if (!exact) out.push(`${f.family} ${f.weight} ${f.style}`);
		}
		return out;
	}, FACES);
	expect(missing).toEqual([]);

	expect(fontRequests.length).toBeGreaterThan(0);
	for (const url of fontRequests) {
		expect(url.startsWith(String(baseURL)), url).toBe(true);
		expect(url).toMatch(/\.woff2$/);
	}
});
