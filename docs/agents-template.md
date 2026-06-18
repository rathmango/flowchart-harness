# AGENTS.md Template For Downstream Repositories

Copy this section into a repository-level `AGENTS.md` when that repository stores algorithm flowcharts.

```md
# Flowchart Instructions

When creating or modifying algorithm flowcharts:

- Do not write Mermaid directly as the source of truth.
- Create or update a `.flow.json` FlowchartSpec first.
- Use the supported standard-symbol profile: `terminal`, `preparation`, `input-output`, `process`, `decision`, `predefined-process`, and `connector`.
- Every `input-output` node must set `io`.
- Validate the spec before rendering:
  - `pnpm exec flowchart-harness validate path/to/chart.flow.json`
  - `pnpm exec flowchart-harness validate path/to/flowchart-directory`
  - or `npx flowchart-harness validate path/to/chart.flow.json`
- If validation fails, repair the FlowchartSpec JSON and validate again.
- Render Mermaid only after validation passes:
  - `pnpm exec flowchart-harness render path/to/chart.flow.json`
  - or `npx flowchart-harness render path/to/chart.flow.json`
- Treat generated Mermaid as derived output, not as the canonical source.
```

For stronger enforcement, add a CI step that validates all committed `.flow.json` files.
