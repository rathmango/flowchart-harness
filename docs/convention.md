# Flowchart Convention

Flowchart Harness uses a small algorithm-flowchart convention inspired by common educational flowchart tools.

The author does not write Mermaid directly. The author writes `FlowchartSpec` JSON, and the harness validates semantic roles before rendering Mermaid.

| Role | Meaning | Mermaid shape |
|---|---|---|
| `start` | Flow begins here | Terminator |
| `end` | Flow stops here | Terminator |
| `prepare` | Initial values, constants, preconfigured data | Preparation / hexagon |
| `input` | User/system input | Input-output parallelogram |
| `output` | Visual, auditory, textual, or data output | Input-output parallelogram |
| `process` | Calculation, state mutation, operation | Process rectangle |
| `decision` | If/else branch | Decision diamond |
| `loop` | Loop marker or grouped repeated block | Subroutine node or `subgraph` |

## Required Rules

- A spec must have at least one `start` node.
- A spec must have at least one `end` node.
- `start` nodes must not have incoming edges.
- `end` nodes must not have outgoing edges.
- A `decision` node must have at least two outgoing edges.
- Every outgoing edge from a `decision` node must have a label.
- A `decision` should use complementary labels such as `yes/no`, `true/false`, or `예/아니오`.
- Every edge endpoint must reference an existing node.
- Every node must be reachable from a start node.
- A loop group must declare `kind: "loop"`, a condition, and at least one node.

## Design Intent

This project exists to prevent a common LLM failure mode: the model draws a pretty state diagram when the user asked for a structured algorithm flowchart.

The harness makes the model commit to semantic roles first. Mermaid is treated as output, not source of truth.
