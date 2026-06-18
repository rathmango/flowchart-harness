---
name: flowchart-harness
description: Create or modify algorithm flowcharts with standard-symbol FlowchartSpec validation before Mermaid rendering. Use when asked for a flowchart, 순서도, 알고리즘 플로우차트, Mermaid flowchart, process logic diagram, or when converting a procedure into a standard flowchart; do not use for state diagrams, mind maps, sequence diagrams, or decorative diagrams unless the user explicitly wants an algorithm flowchart.
---

# Flowchart Harness

Use this skill to prevent direct Mermaid authoring for algorithm flowcharts. Mermaid is a render artifact. `FlowchartSpec` JSON is the source of truth.

## Required Workflow

1. Create or edit a `.flow.json` FlowchartSpec first.
2. Use the supported standard-symbol profile: `terminal`, `preparation`, `input-output`, `process`, `decision`, `predefined-process`, and `connector`.
3. Do not write Mermaid directly.
4. Validate the spec with `flowchart-harness validate <file.flow.json>`.
5. If validation fails, repair the FlowchartSpec and validate again.
6. Render Mermaid only after validation passes: `flowchart-harness render <file.flow.json>`.
7. Present or save the generated Mermaid as derived output, not as the canonical source.

## Command Selection

If the package is installed in the current repo:

```bash
pnpm exec flowchart-harness validate path/to/chart.flow.json
pnpm exec flowchart-harness validate path/to/flowchart-directory
pnpm exec flowchart-harness render path/to/chart.flow.json
```

If working from this repository during development:

```bash
pnpm build
node dist/cli.js validate path/to/chart.flow.json
node dist/cli.js validate path/to/flowchart-directory
node dist/cli.js render path/to/chart.flow.json
```

If the package is not installed but `npx` is acceptable:

```bash
npx flowchart-harness validate path/to/chart.flow.json
npx flowchart-harness render path/to/chart.flow.json
```

## FlowchartSpec Rules

- Use `terminal` with `terminal: "start"` for the start point.
- Use `terminal` with `terminal: "end"` for end points.
- Use `preparation` for initialization, predefined arrays, constants, and setup.
- Use `input-output` with `io: "input"` for user/system input.
- Use `input-output` with `io: "output"` for visible, audible, textual, haptic, or data output.
- Always set `io` on `input-output` nodes.
- Use `process` for calculations, state mutation, movement, assignment, and execution.
- Use `decision` for if/else branching.
- Label every outgoing edge from a `decision`.
- Use `groups` for repeated regions. Do not model loops as a standalone nonstandard node symbol.

For symbol selection details, read `references/symbol-selection.md` when the right symbol is ambiguous.

## Failure Handling

- If validation reports errors, fix the JSON source, not the Mermaid.
- If the user asks for Mermaid only, still create and validate a temporary FlowchartSpec first, then return the rendered Mermaid.
- If the requested diagram is not an algorithm flowchart, state that this skill may not apply and use the appropriate diagram type.
- If the harness is unavailable in the environment, produce FlowchartSpec JSON and clearly state that validation could not be run.
