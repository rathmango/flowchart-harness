# Enforcement Model

Flowchart Harness is not only a Mermaid renderer. It is a layered harness for making agents produce auditable algorithm flowcharts.

## Layers

| Layer | File or tool | What it enforces |
|---|---|---|
| Agent behavior | `codex-skill/flowchart-harness/SKILL.md` | The agent must create `FlowchartSpec` before Mermaid. |
| Repository policy | `AGENTS.md` | Contributors in this repo follow the same flowchart rules. |
| Downstream policy | `docs/agents-template.md` | Other repos can copy the same agent rule. |
| Runtime gate | `flowchart-harness validate` | Invalid symbols, missing fields, broken branches, and unreachable nodes fail. |
| CI gate | `.github/workflows/ci.yml` | Committed examples must validate before merge. |
| Render step | `flowchart-harness render` | Mermaid is generated only from valid `FlowchartSpec`. |

## Required Authoring Path

```text
user request
  -> agent writes FlowchartSpec JSON
  -> CLI validates FlowchartSpec
  -> agent repairs JSON if needed
  -> CLI renders Mermaid
  -> Mermaid is treated as derived output
```

Direct Mermaid authoring bypasses the harness and is not accepted for algorithm flowcharts.

## Current Enforcement Strength

The current MVP strongly enforces the source format and semantic checks when the CLI or CI is run. It cannot physically stop a model from typing Mermaid in a chat window, but the Skill and `AGENTS.md` make that behavior invalid for this project, and the CLI/CI gate prevents invalid committed specs from passing.

## Future Stronger Gate

A future MCP or tool-only integration can make the render step stricter by exposing only structured `FlowchartSpec` creation and validation tools to the agent. That would reduce the chance of direct Mermaid output even further.
