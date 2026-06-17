# Flowchart Convention

Flowchart Harness uses a standard-first algorithm flowchart convention based on ISO 5807 / ANSI-style information-processing flowchart symbols.

The author does not write Mermaid directly. The author writes `FlowchartSpec` JSON, and the harness validates standard symbol usage before rendering Mermaid.

| Symbol | Meaning | Mermaid shape |
|---|---|---|
| `terminal` | Beginning or ending point | Terminator |
| `preparation` | Initial values, constants, preconfigured data | Preparation / hexagon |
| `input-output` | Data or control input/output | Input-output parallelogram |
| `process` | Calculation, state mutation, operation | Process rectangle |
| `decision` | If/else branch | Decision diamond |
| `predefined-process` | Named routine or subprocess | Double-sided process |
| `connector` | On-page continuation point | Connector circle |

`groups` are not flowchart symbols. They are a harness-level structure for keeping repeated regions auditable while still rendering to Mermaid `subgraph`.

## Required Rules

- A spec must have at least one `terminal` node with `terminal: "start"`.
- A spec must have at least one `terminal` node with `terminal: "end"`.
- Start terminals must not have incoming edges.
- End terminals must not have outgoing edges.
- Every `input-output` node must set `io` to `input`, `output`, or `input-output`.
- A `decision` node must have at least two outgoing edges.
- Every outgoing edge from a `decision` node must have a label.
- A `decision` should use complementary labels such as `yes/no`, `true/false`, or `예/아니오`.
- Every edge endpoint must reference an existing node.
- Every node must be reachable from a start node.
- A loop group must declare `kind: "loop"`, a condition, and at least one node.
- If a loop group declares `entry` or `exit`, that node must be inside the group.

## Design Intent

This project exists to prevent a common LLM failure mode: the model draws a pretty state diagram when the user asked for a standard algorithm flowchart.

The harness makes the model commit to standard symbols first. Mermaid is treated as output, not source of truth.
