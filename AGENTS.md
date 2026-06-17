# flowchart-harness Agent Instructions

This repository builds an agent-facing harness for standard-symbol algorithm flowcharts.

When creating or modifying flowcharts in this repository:

- Do not write Mermaid as the source of truth.
- Create or update `.flow.json` FlowchartSpec files first.
- Validate specs with `node dist/cli.js validate <file>` or `pnpm exec flowchart-harness validate <file>`.
- Render Mermaid only after validation passes.
- Treat generated Mermaid as derived output.
- Keep the default profile standard-first: do not introduce project-specific node roles such as `start`, `input`, or `output` as primary node types.

Before committing changes:

- Run `pnpm test`.
- Run `pnpm validate:examples`.
- Do not commit `dist/` or `node_modules/`.

Public claims must be precise:

- Say "ISO 5807-style profile" or "standard-symbol profile" unless formal conformance has been proven.
- Do not claim full ISO compliance.
