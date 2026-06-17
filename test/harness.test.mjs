import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import test from "node:test";
import { renderMermaid, validateFlowchart } from "../dist/index.js";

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
