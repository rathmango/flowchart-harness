# CI Gate

CI should verify both the TypeScript package and the example FlowchartSpec files.

Recommended checks:

```bash
pnpm install --frozen-lockfile
pnpm test
pnpm validate:examples
```

`validate:examples` builds the CLI and validates every `.flow.json` file under `examples/`.

In downstream repositories, run the same validation against committed `.flow.json` files before rendering Mermaid for documentation.

For example:

```bash
pnpm exec flowchart-harness validate docs
```
