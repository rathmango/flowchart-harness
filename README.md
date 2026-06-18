# flowchart-harness

A semantic harness for LLM-generated algorithm flowcharts.

Flowchart Harness keeps Mermaid as the renderer, but prevents the model from writing Mermaid directly. The model must produce a structured `FlowchartSpec` first. The harness validates a core standard-symbol profile for algorithm flowcharts, then renders Mermaid.

## Why

LLMs often produce diagrams that look plausible but mix state diagrams, process diagrams, and algorithm flowcharts. This project adds a small contract:

```text
FlowchartSpec JSON -> semantic validation -> Mermaid output
```

Mermaid is output. `FlowchartSpec` is the source of truth.

## Design Basis

This project does not invent flowchart symbols. The default profile is based on an ISO 5807-style information-processing flowchart subset: terminal, preparation, input/output, process, decision, predefined process, connector, and flowline. The new part is the LLM-facing validation harness on top.

See [docs/references.md](docs/references.md) for the reference basis and what is new in this project.

## Install

```bash
pnpm install
pnpm build
```

## CLI

```bash
pnpm exec flowchart-harness validate examples/bow-score-maze.flow.json
pnpm exec flowchart-harness validate examples
pnpm exec flowchart-harness render examples/bow-score-maze.flow.json
```

During local development:

```bash
pnpm build
node dist/cli.js validate examples/bow-score-maze.flow.json
node dist/cli.js validate examples
node dist/cli.js render examples/bow-score-maze.flow.json
```

## Agent Harness

This package is the deterministic engine. The agent-facing harness lives in:

```text
codex-skill/flowchart-harness/
```

For Codex integration details, see [docs/codex.md](docs/codex.md). For the enforcement layers, see [docs/enforcement-model.md](docs/enforcement-model.md). For downstream `AGENTS.md` policy, see [docs/agents-template.md](docs/agents-template.md). For CI usage, see [docs/ci.md](docs/ci.md). For publishing, see [docs/publishing.md](docs/publishing.md). For planned work, see [docs/roadmap.md](docs/roadmap.md).

See [CONTRIBUTING.md](CONTRIBUTING.md) before changing validation or rendering behavior.

## FlowchartSpec

```json
{
  "version": "0.1",
  "title": "Example",
  "direction": "TD",
  "nodes": [
    { "id": "start", "symbol": "terminal", "terminal": "start", "label": "시작" },
    { "id": "prepare", "symbol": "preparation", "label": "변수 초기화" },
    { "id": "input", "symbol": "input-output", "io": "input", "label": "사용자 입력" },
    { "id": "process", "symbol": "process", "label": "값 계산" },
    { "id": "decision", "symbol": "decision", "label": "조건을 만족하는가?" },
    { "id": "output", "symbol": "input-output", "io": "output", "label": "결과 출력" },
    { "id": "end", "symbol": "terminal", "terminal": "end", "label": "끝" }
  ],
  "edges": [
    { "from": "start", "to": "prepare" },
    { "from": "prepare", "to": "input" },
    { "from": "input", "to": "process" },
    { "from": "process", "to": "decision" },
    { "from": "decision", "to": "output", "label": "예" },
    { "from": "decision", "to": "end", "label": "아니오" },
    { "from": "output", "to": "end" }
  ]
}
```

## Standard Symbols

| Symbol | Meaning | Rendered as |
|---|---|---|
| `terminal` | Start or end | Terminator |
| `preparation` | Initialization, constants, predefined data | Preparation / hexagon |
| `input-output` | Input or output | Parallelogram |
| `process` | Calculation or state change | Rectangle |
| `decision` | If/else branch | Diamond |
| `predefined-process` | Subroutine or named process | Double-sided process |
| `connector` | On-page continuation point | Circle |

Loop regions are represented with harness-level `groups`; they are not treated as a separate flowchart symbol.

## JSON Schema

The schema is available at:

```text
schemas/flowchart-spec.schema.json
```

Use it as the first gate for structured output, then run `validateFlowchart` for semantic rules that JSON Schema cannot express well.

## Library

```ts
import { renderMermaid, validateFlowchart } from "flowchart-harness";

const validation = validateFlowchart(spec);
if (!validation.ok) {
  console.log(validation.issues);
}

const mermaid = renderMermaid(spec);
```

## Status

This is an early MVP. The first goal is to make LLM-generated flowcharts structurally auditable before they become Mermaid.
