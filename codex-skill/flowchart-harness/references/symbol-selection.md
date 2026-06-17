# Symbol Selection

Use this reference only when choosing the correct `symbol` is ambiguous.

| Intent | Use |
|---|---|
| Begin or stop a flow | `terminal` with `terminal: "start"` or `"end"` |
| Initialize variables, constants, arrays, prepared data, or preconditions | `preparation` |
| Receive user action, sensor input, file input, or external input | `input-output` with `io: "input"` |
| Emit visual, audio, text, file, haptic, or external output | `input-output` with `io: "output"` |
| Calculate, assign, mutate state, move an object, update progress | `process` |
| Ask an if/else question | `decision` |
| Call a named routine already defined elsewhere | `predefined-process` |
| Continue a flow on the same page | `connector` |

Decision nodes must have labeled outgoing edges. Prefer complementary branch labels such as `예`/`아니오`, `yes`/`no`, or `true`/`false`.

Loop regions are declared with `groups`. A loop group is not a flowchart symbol; it is a harness-level wrapper for a repeated region.
