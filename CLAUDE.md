# CLAUDE.md: rules for the coding agent

You are porting a finished, user-approved prototype into a maintainable static website. This is a port, not a redesign. Read this file at the start of every session.

## Read before writing any code

1. `docs/01-BRIEF.md`: goals, stack, architecture, conventions.
2. `docs/02-SPEC.md`: exact behaviour and every tuned constant.
3. `docs/03-CONTENT.md`: the content pipeline and schemas.
4. `docs/04-PLAN.md`: milestones, tasks, and definitions of done.
5. `reference/orbit-prototype.html`: the behavioural and visual source of truth. Open it in a browser and use it.

## Non-negotiable rules

1. **Match the prototype.** Every motion, colour, size, and interaction must match `reference/orbit-prototype.html` unless `docs/02-SPEC.md` lists an intentional change. When in doubt, the prototype wins.
2. **Do not retune.** Constants in `docs/02-SPEC.md` are final. Move them into `src/config/` with comments; never change a value without the owner's approval.
3. **No hard-coded text.** Every user-visible string (including labels, hints, alt text, aria labels, page titles, and canvas annotations) comes from `content/`. Components receive text as props or from the content layer. The text-coverage test in milestone M3 must pass from then on.
4. **One source of colour.** All colours come from `design/tokens.json` through generated CSS custom properties. No hex, rgb, or named colours anywhere else in `src/`.
5. **Work milestone by milestone** from `docs/04-PLAN.md`. Do not start a milestone until the previous one meets its definition of done. Tick tasks in `docs/04-PLAN.md` as you finish them and add a dated line to its Progress log at the end of each session.
6. **Stay in scope.** No new features, sections, animations, libraries, frameworks, analytics, or tracking beyond what the docs describe. No React, Vue, or Svelte. No CSS frameworks.
7. **Stop and ask** instead of guessing when: the spec and prototype disagree; a requirement is ambiguous; a dependency not listed in the brief seems necessary; a test cannot pass without changing a constant or the design; or a task would take you outside the current milestone.
8. **Never fill gaps with invented content.** Missing links, files, captions, or facts stay `TBA` and render as "Coming soon" (see `docs/03-CONTENT.md`). Add any new gap you find to `content/to-be-added.md`.
9. **Verify, do not assume.** Run the dev server and the test suite after each task. For visual work, compare screenshots against the prototype (see M1).

## Code conventions

- TypeScript, `strict: true`. Plain DOM and Canvas 2D for the animation.
- Indent with tabs, never spaces.
- Comments go on the line before the code they describe, or inline at the end of a short line. Do not right-align or column-justify comments.
- One responsibility per module; keep files under roughly 300 lines.
- Name constants in `UPPER_SNAKE_CASE` in `src/config/`, each with a one-line comment saying what it controls and its unit.
- Commit at the end of each task with a message that names the milestone and task, e.g. `M2.3: generate CSS variables from tokens.json`.
