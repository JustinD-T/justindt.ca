// Runs Vitest with any arguments passed through: `npm test`, `npm test -- --watch`.
//
// Why a wrapper: on Windows, Git Bash and VS Code's terminal can start in "c:\..." (lowercase drive letter).
// Vitest then loads two copies of its own module and every test fails with "failed to find the current
// suite". Re-launching from the same folder with an upper-case drive letter avoids it. Elsewhere the
// path is unchanged and this is a plain pass-through.
import { spawnSync } from "node:child_process";
import { join } from "node:path";
import { fileURLToPath } from "node:url";

const repo = fileURLToPath(new URL("..", import.meta.url)).replace(/^[a-z]:/, (d) => d.toUpperCase());
const cli = join(repo, "node_modules", "vitest", "vitest.mjs");
const result = spawnSync(process.execPath, [cli, ...process.argv.slice(2)], { cwd: repo, stdio: "inherit" });
process.exit(result.status ?? 1);
