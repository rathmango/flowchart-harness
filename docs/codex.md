# Codex Integration

Flowchart Harness becomes a real agent harness when the deterministic engine is paired with a Codex Skill.

For the full enforcement model, see [enforcement-model.md](enforcement-model.md).

## Skill Install Shape

This repository ships a skill at:

```text
codex-skill/flowchart-harness/
```

Copy or install that directory into a Codex skills directory, then ask Codex to use `$flowchart-harness`.

For downstream repositories, copy the policy from [agents-template.md](agents-template.md) into that repository's `AGENTS.md`.

## Expected Agent Behavior

When a user asks for an algorithm flowchart, Codex should:

1. Create `FlowchartSpec` JSON.
2. Validate it.
3. Repair validation errors.
4. Render Mermaid only after validation passes.
5. Return the rendered Mermaid as generated output.

Codex should not hand-write Mermaid first.

## Example Prompt

```text
Use $flowchart-harness to create a standard-symbol flowchart for this process:
The user pulls a bow string, release energy is calculated, a light moves through score nodes, and each reached node plays a note until the score completes or energy runs out.
```

## Repair Loop

If validation fails:

```text
FlowchartSpec -> validate -> errors -> edit FlowchartSpec -> validate again
```

Do not patch generated Mermaid to bypass validation.
