// ESLint flat config. Formatting (tabs, quotes, wrapping) is Prettier's job; ESLint checks correctness only.
import js from "@eslint/js";
import tseslint from "typescript-eslint";
import astro from "eslint-plugin-astro";
import globals from "globals";

export default tseslint.config(
	{
		// reference/ is the approved prototype and must stay byte-identical; never lint it
		ignores: ["dist/", ".astro/", "node_modules/", "reference/", "test-results/", "playwright-report/"],
	},
	js.configs.recommended,
	...tseslint.configs.strict,
	...astro.configs.recommended,
	{
		languageOptions: {
			globals: { ...globals.browser, ...globals.node },
		},
		rules: {
			// Unused arguments are allowed when prefixed with an underscore
			"@typescript-eslint/no-unused-vars": [
				"error",
				{ argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
			],
			// Type-only imports keep runtime bundles free of type modules (matches verbatimModuleSyntax)
			"@typescript-eslint/consistent-type-imports": "error",
			// tsconfig enables noUncheckedIndexedAccess, so `list[i]` inside a bounds-checked index loop is
			// typed `T | undefined`. The simulation's hot loops index arrays directly; `list[i]!` is the honest fix.
			"@typescript-eslint/no-non-null-assertion": "off",
		},
	},
);
