# flowchart-harness

A semantic harness for LLM-generated algorithm flowcharts.

Flowchart Harness keeps Mermaid as the renderer, but prevents the model from writing Mermaid directly. The model must produce a structured `FlowchartSpec` first. The harness validates semantic roles such as input, output, process, decision, preparation, loop, start, and end, then renders Mermaid.

## Why

LLMs often produce diagrams that look plausible but mix state diagrams, process diagrams, and algorithm flowcharts. This project adds a small contract:

```text
FlowchartSpec JSON -> semantic validation -> Mermaid output
```

Mermaid is output. `FlowchartSpec` is the source of truth.

## Install

```bash
pnpm install
pnpm build
```

## CLI

```bash
pnpm exec flowchart-harness validate examples/bow-score-maze.flow.json
pnpm exec flowchart-harness render examples/bow-score-maze.flow.json
```

During local development:

```bash
pnpm build
node dist/cli.js validate examples/bow-score-maze.flow.json
node dist/cli.js render examples/bow-score-maze.flow.json
```

## FlowchartSpec

```json
{
  "version": "0.1",
  "title": "Example",
  "direction": "TD",
  "nodes": [
    { "id": "start", "role": "start", "label": "시작" },
    { "id": "prepare", "role": "prepare", "label": "변수 초기화" },
    { "id": "input", "role": "input", "label": "사용자 입력" },
    { "id": "process", "role": "process", "label": "값 계산" },
    { "id": "decision", "role": "decision", "label": "조건을 만족하는가?" },
    { "id": "output", "role": "output", "label": "결과 출력" },
    { "id": "end", "role": "end", "label": "끝" }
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

## Roles

| Role | Meaning | Rendered as |
|---|---|---|
| `start` | Start | Terminator |
| `end` | End | Terminator |
| `prepare` | Initialization, constants, predefined data | Preparation / hexagon |
| `input` | Input | Parallelogram |
| `output` | Output | Parallelogram |
| `process` | Calculation or state change | Rectangle |
| `decision` | If/else branch | Diamond |
| `loop` | Repeated block marker | Subroutine or grouped subgraph |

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
