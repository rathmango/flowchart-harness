# LLM Contract

When an LLM is asked to generate a flowchart for this project, it must follow this contract.

## Do

1. Produce `FlowchartSpec` JSON first.
2. Assign exactly one standard `symbol` to every node.
3. Use `terminal` with `terminal: "start"` or `terminal: "end"` for beginning and ending points.
4. Use `preparation` for constants, variables, arrays, predefined patterns, and initial state.
5. Use `input-output` with `io: "input"`, `io: "output"`, or `io: "input-output"` for input/output.
6. Use `process` for calculations and state changes.
7. Use `decision` for every if/else branch.
8. Label every outgoing decision edge.
9. Use `groups` for repeated regions such as `while`, `repeat`, or `always`.
10. Let the harness render Mermaid.

## Do Not

- Do not write Mermaid as the source of truth.
- Do not use rectangles for everything.
- Do not hide if/else branches inside process labels.
- Do not make unlabeled decision arrows.
- Do not create isolated nodes.
- Do not use a state diagram when the user asked for an algorithm flowchart.

## Minimal Prompt

```text
Create a FlowchartSpec JSON, not Mermaid.
Use standard symbols: terminal, preparation, input-output, process, decision, predefined-process, connector.
Every decision must have labeled outgoing edges.
Every input-output node must set io.
Use groups for repeated sections.
The output must validate with flowchart-harness.
```
