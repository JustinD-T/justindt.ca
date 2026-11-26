import { defineConfig } from "vitest/config";

// Unit tests cover pure functions only (projection, physics steps, token generation, content helpers).
// Run them with `npm test`, which goes through scripts/vitest.mjs (see the Windows note there).
export default defineConfig({
	test: {
		include: ["tests/unit/**/*.test.ts"],
		environment: "node",
	},
});
