# Orbit site: handoff package

This folder is the starting point for a coding agent (Claude Code recommended) to build the production website from the approved prototype.

## How to use it

1. Create an empty git repository and copy everything in this folder into its root.
2. Open the repository in Claude Code and start with: "Read CLAUDE.md and the docs it lists, then begin milestone M0 in docs/04-PLAN.md."
3. At the start of each later session: "Read CLAUDE.md, check the Progress log in docs/04-PLAN.md, and continue with the next unchecked task."
4. Review the agent's work at the end of each milestone before letting it move on.

## What is inside

| Path | Purpose |
|---|---|
| `CLAUDE.md` | Rules the agent re-reads every session: match the prototype, no retuning, no hard-coded text, one colour source, milestone discipline, when to stop and ask |
| `docs/01-BRIEF.md` | Goals, stack, architecture, routing |
| `docs/02-SPEC.md` | Every behaviour and tuned constant, plus the list of intentional changes |
| `docs/03-CONTENT.md` | How content files compile into the site, schemas, and the text-coverage test |
| `docs/04-PLAN.md` | Milestones M0 to M7 with tasks, definitions of done, the QA checklist, open items, and a progress log |
| `design/tokens.json` | All colours (violet active; baltic and khaki kept as alternates), shading, and font choices |
| `content/` | Every word on the site, with comments showing where each value appears |
| `content/to-be-added.md` | Everything still missing (dead links, files like the CV, info to expand), with exactly where each goes; pending items show as "Coming soon" until filled in |
| `reference/orbit-prototype.html` | The approved prototype: the source of truth for look and behaviour |

## After the site is built

- **Edit text:** change a file in `content/`, then rebuild.
- **Change colours:** edit `design/tokens.json` (or change `activePalette`).
- **Fill in a pending item:** replace its `TBA` value, then tick it in `content/to-be-added.md`. Run `npm run tba` to see what is left.
- **Add a research project:** copy a file in `content/research/`, and add one body to `src/config/bodies.ts`.
