import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { fileURLToPath } from "node:url";
import { renderMermaid, validateFlowchart } from "../dist/index.js";

const repoRoot = fileURLToPath(new URL("..", import.meta.url));

test("validates and renders Bow Score Maze", async () => {
  const spec = JSON.parse(await readFile(new URL("../examples/bow-score-maze.flow.json", import.meta.url), "utf8"));
  const validation = validateFlowchart(spec);
  assert.equal(validation.ok, true, validation.issues.map((issue) => issue.message).join("\n"));

  const mermaid = renderMermaid(spec);
  assert.match(mermaid, /flowchart TD/);
  assert.match(mermaid, /prepare_score\{\{/);
  assert.match(mermaid, /pull_string\[\/"/);
  assert.match(mermaid, /hit_note\{"/);
  assert.match(mermaid, /subgraph unfold_loop/);
});

test("rejects unlabeled decision branches", () => {
  const spec = {
    version: "0.1",
    title: "Invalid",
    nodes: [
      { id: "start", symbol: "terminal", terminal: "start", label: "Start" },
      { id: "decide", symbol: "decision", label: "Continue?" },
      { id: "end_yes", symbol: "terminal", terminal: "end", label: "End yes" },
      { id: "end_no", symbol: "terminal", terminal: "end", label: "End no" }
    ],
    edges: [
      { from: "start", to: "decide" },
      { from: "decide", to: "end_yes" },
      { from: "decide", to: "end_no", label: "No" }
    ]
  };

  const validation = validateFlowchart(spec);
  assert.equal(validation.ok, false);
  assert.equal(validation.issues.some((issue) => issue.code === "decision.edge_label"), true);
});

test("rejects unknown node properties", () => {
  const spec = {
    version: "0.1",
    title: "Invalid extra property",
    nodes: [
      { id: "start", symbol: "terminal", terminal: "start", label: "Start" },
      { id: "work", symbol: "process", label: "Work", shape: "diamond" },
      { id: "done", symbol: "terminal", terminal: "end", label: "Done" }
    ],
    edges: [
      { from: "start", to: "work" },
      { from: "work", to: "done" }
    ]
  };

  const validation = validateFlowchart(spec);
  assert.equal(validation.ok, false);
  assert.equal(validation.issues.some((issue) => issue.code === "node.additional_property"), true);
});

test("requires io metadata on input-output nodes", () => {
  const spec = {
    version: "0.1",
    title: "Invalid missing io",
    nodes: [
      { id: "start", symbol: "terminal", terminal: "start", label: "Start" },
      { id: "input", symbol: "input-output", label: "Read input" },
      { id: "done", symbol: "terminal", terminal: "end", label: "Done" }
    ],
    edges: [
      { from: "start", to: "input" },
      { from: "input", to: "done" }
    ]
  };

  const validation = validateFlowchart(spec);
  assert.equal(validation.ok, false);
  assert.equal(validation.issues.some((issue) => issue.code === "node.io"), true);
});

test("renders Mermaid-safe ids for reserved source ids", () => {
  const spec = {
    version: "0.1",
    title: "Reserved ids",
    nodes: [
      { id: "start", symbol: "terminal", terminal: "start", label: "Start" },
      { id: "end", symbol: "terminal", terminal: "end", label: "End" }
    ],
    edges: [{ from: "start", to: "end" }]
  };

  const mermaid = renderMermaid(spec);
  assert.match(mermaid, /node_end\(\["End"\]\)/);
  assert.match(mermaid, /start --> node_end/);
  assert.doesNotMatch(mermaid, /^\s+end\(\[/m);
});

test("CLI validates a directory of FlowchartSpec files", () => {
  const result = spawnSync(process.execPath, ["dist/cli.js", "validate", "examples"], {
    cwd: repoRoot,
    encoding: "utf8"
  });

  assert.equal(result.status, 0, result.stderr);
  assert.match(result.stdout, /examples\/bow-score-maze\.flow\.json: FlowchartSpec is valid\./);
  assert.match(result.stdout, /examples\/simple-loop\.flow\.json: FlowchartSpec is valid\./);
});

test("CLI rejects render with multiple targets", () => {
  const result = spawnSync(process.execPath, ["dist/cli.js", "render", "examples", "examples/simple-loop.flow.json"], {
    cwd: repoRoot,
    encoding: "utf8"
  });

  assert.notEqual(result.status, 0);
  assert.match(result.stderr, /render expects exactly one FlowchartSpec file/);
});
