# Contributing

Flowchart Harness is an early MVP. Contributions should keep the project focused on agent-generated algorithm flowcharts, not general diagram generation.

## Development

```bash
pnpm install
pnpm test
pnpm validate:examples
```

Before opening a pull request, run:

```bash
pnpm test
pnpm validate:examples
```

If you have Codex skill tooling installed, also validate the bundled skill with its `quick_validate.py` helper.

## Flowchart Rules

- Do not hand-write Mermaid as the source of truth.
- Add or update `.flow.json` specs first.
- Validate specs before rendering Mermaid.
- Keep public claims precise: say "ISO 5807-style profile" or "standard-symbol profile", not full ISO conformance.
- Add tests when changing validation or rendering behavior.

## Adding Symbols

New symbols should only be added when all of these are true:

- The symbol has a clear basis in established flowchart notation.
- The JSON Schema and runtime validator are updated together.
- The Mermaid renderer can map the symbol accurately.
- The symbol selection docs and tests are updated.
