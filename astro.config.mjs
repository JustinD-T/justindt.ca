// @ts-check
import { defineConfig } from "astro/config";

// Static output only (01-BRIEF.md). Pages build to /about.html etc. so every host serves /about without a redirect.
export default defineConfig({
	output: "static",
	trailingSlash: "never",
	build: {
		format: "file",
	},
	// Port 4321 is used by the dev server and by Playwright's preview server
	server: {
		port: 4321,
	},
	devToolbar: {
		enabled: false,
	},
});
