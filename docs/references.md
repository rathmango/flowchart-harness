# References And Design Basis

Flowchart Harness is a standard-first harness. It is not based on a user example or an educational flowchart app.

The project combines three layers:

1. Established global flowchart symbol conventions.
2. Mermaid rendering capabilities.
3. A new LLM-facing semantic validation contract.

## Normative Design Basis

The default profile is based on ISO 5807:1985, *Information processing - Documentation symbols and conventions for data, program and system flowcharts, program network charts and system resources charts*.

ISO 5807 defines symbols for information-processing documentation and gives conventions for data flowcharts, program flowcharts, system flowcharts, program network charts, and system resources charts.

FIPS PUB 24 / ANSI X3.5 is kept as a historical reference because it documents the same information-processing flowchart symbol tradition in an openly available public document.

## Adopted Standard-Symbol Profile

The node symbols in `FlowchartSpec` intentionally use standard symbol names rather than project-specific names. Version 0.1 adopts a focused algorithm-flowchart subset that the renderer can map accurately:

| Harness symbol | Standard basis |
|---|---|
| `terminal` | Terminal / start-end symbol |
| `preparation` | Preparation / initialization symbol |
| `input-output` | Input-output symbol |
| `process` | Process / operation symbol |
| `decision` | Decision / branching symbol |
| `predefined-process` | Predefined process / subroutine symbol |
| `connector` | On-page connector |
| Edges | Flowline / direction of control |

Other ISO-style symbols, such as document, storage, manual input, manual operation, and annotation, are intentionally left out of the 0.1 runtime profile until they have exact renderer mappings and validation rules.

## Adopted From Mermaid

Mermaid is used only as a rendering target.

Mermaid flowcharts support node shapes and edges. Mermaid's expanded flowchart shape list includes shapes such as:

- process / rectangle
- decision / diamond
- input-output / lean-right parallelogram
- prepare / hexagon
- terminal / stadium

Flowchart Harness maps standard `symbol` values to Mermaid syntax so the author does not hand-code Mermaid directly.

## New In This Project

The new part is the LLM harness:

- The LLM must emit `FlowchartSpec` JSON first.
- Every node must have an explicit standard `symbol`.
- `decision` nodes must have labeled branches.
- Loop regions must be declared as `groups`.
- Mermaid is generated after validation.
- Mermaid is not the source of truth.

This is the core product. The standard flowchart shapes are not new; the enforcement layer for LLM-generated diagrams is the new contribution.
