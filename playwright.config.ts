import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against the production build served by `astro preview`, never the dev server,
// so they see exactly what ships. Port 4322 keeps them clear of a dev server running on 4321.
const PORT = 4322;

export default defineConfig({
	testDir: "tests/e2e",
	fullyParallel: true,
	forbidOnly: !!process.env.CI,
	retries: process.env.CI ? 1 : 0,
	reporter: process.env.CI ? "github" : "list",
	use: {
		baseURL: `http://localhost:${PORT}`,
		trace: "retain-on-failure",
	},
	projects: [
		{
			name: "desktop",
			testIgnore: ["**/parity.spec.ts", "**/perf.spec.ts"],
			use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
		},
		{
			// Prototype-vs-port screenshot comparison (M1.7); each test makes its own viewport contexts
			name: "parity",
			testMatch: "**/parity.spec.ts",
			use: { ...devices["Desktop Chrome"] },
		},
		{
			// Frame-time budget (M5.5): runs after the other projects, so no other test competes for the CPU
			name: "perf",
			testMatch: "**/perf.spec.ts",
			dependencies: ["desktop", "parity"],
			use: { ...devices["Desktop Chrome"], viewport: { width: 1440, height: 900 } },
		},
	],
	webServer: {
		command: `npm run build && npm run preview -- --port ${PORT}`,
		url: `http://localhost:${PORT}`,
		reuseExistingServer: false,
		timeout: 120_000,
		stdout: "ignore",
		stderr: "pipe",
	},
});
