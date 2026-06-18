# Publishing

This project is prepared for two publishing surfaces:

- GitHub repository for source, docs, issues, and CI.
- npm package for the CLI/library and bundled Codex Skill.

## GitHub

Create a public repository, then push:

```bash
gh repo create rathmango/flowchart-harness --public --source=. --remote=origin --push
```

If the repository already exists:

```bash
git remote add origin https://github.com/rathmango/flowchart-harness.git
git push -u origin main
```

## Pre-Publish Checks

```bash
pnpm test
pnpm validate:examples
npm pack --dry-run
```

If Codex skill tooling is available, also validate:

```bash
python3 path/to/quick_validate.py codex-skill/flowchart-harness
```

## npm

Publish only after the GitHub repository exists and CI passes:

```bash
npm publish --access public
```

The package runs `prepare`, so `dist/` is built before packing. `dist/` is intentionally ignored in git but included in the npm package via `package.json` `files`.
