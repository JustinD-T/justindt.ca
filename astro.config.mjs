// @ts-check
import { execFileSync } from "node:child_process";
import { resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { defineConfig } from "astro/config";
import { remarkRunIn } from "./src/lib/remark-run-in.ts";

const TOKENS_JSON = fileURLToPath(new URL("./design/tokens.json", import.meta.url));
const same = (/** @type {string} */ a, /** @type {string} */ b) =>
	resolve(a).toLowerCase() === resolve(b).toLowerCase();

// During `npm run dev`, regenerate src/styles/tokens.css whenever design/tokens.json is saved,
// so colour edits show up live (dev and build also run the generator once before starting).
/** @type {import("astro").AstroIntegration} */
const tokensWatcher = {
	name: "tokens-watcher",
	hooks: {
		"astro:server:setup": ({ server, logger }) => {
			server.watcher.add(TOKENS_JSON);
			server.watcher.on("change", (path) => {
				if (!same(path, TOKENS_JSON)) return;
				try {
					execFileSync(process.execPath, ["scripts/build-tokens.ts"], { stdio: "pipe" });
					logger.info("design/tokens.json changed: regenerated src/styles/tokens.css");
				} catch (e) {
					logger.error(String(/** @type {{ stderr?: Buffer }} */ (e).stderr ?? e));
				}
			});
		},
	},
};

// Static output only (01-BRIEF.md). Pages build to /about.html etc. so every host serves /about without a redirect.
export default defineConfig({
	output: "static",
	trailingSlash: "never",
	build: {
		format: "file",
	},
	integrations: [tokensWatcher],
	// content/ bodies: "## Heading" + paragraph become run-in paragraphs; HTML comments are dropped
	markdown: {
		remarkPlugins: [remarkRunIn],
	},
	// Dev server port (Playwright's e2e preview server uses 4322)
	server: {
		port: 4321,
	},
	devToolbar: {
		enabled: false,
	},
});
