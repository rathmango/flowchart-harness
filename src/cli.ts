#!/usr/bin/env node
import { readFile } from "node:fs/promises";
import { renderMermaid } from "./renderMermaid.js";
import { FlowchartSpec } from "./types.js";
import { validateFlowchart } from "./validate.js";

type Command = "validate" | "render" | "help";

async function main() {
  const [commandArg, fileArg] = process.argv.slice(2);
  const command = normalizeCommand(commandArg);

  if (command === "help" || !fileArg) {
    printHelp(commandArg && command !== "help" ? 1 : 0);
    return;
  }

  const spec = await readSpec(fileArg);

  if (command === "validate") {
    const result = validateFlowchart(spec);
    for (const issue of result.issues) {
      const path = issue.path ? ` ${issue.path}` : "";
      console.error(`${issue.severity.toUpperCase()} ${issue.code}${path}: ${issue.message}`);
    }
    if (!result.ok) process.exitCode = 1;
    else console.log("FlowchartSpec is valid.");
    return;
  }

  if (command === "render") {
    process.stdout.write(renderMermaid(spec as FlowchartSpec));
    return;
  }

  printHelp(1);
}

function normalizeCommand(value: string | undefined): Command {
  if (value === "validate" || value === "render") return value;
  return "help";
}

async function readSpec(file: string) {
  const source = file === "-" ? await readStdin() : await readFile(file, "utf8");
  return JSON.parse(source) as unknown;
}

async function readStdin() {
  const chunks: Buffer[] = [];
  for await (const chunk of process.stdin) {
    chunks.push(Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk));
  }
  return Buffer.concat(chunks).toString("utf8");
}

function printHelp(exitCode: number) {
  const stream = exitCode === 0 ? process.stdout : process.stderr;
  stream.write(`flowchart-harness

Usage:
  flowchart-harness validate <file.flow.json>
  flowchart-harness render <file.flow.json>
  cat file.flow.json | flowchart-harness render -

Commands:
  validate  Check FlowchartSpec semantic rules.
  render    Validate and render FlowchartSpec to Mermaid.
`);
  process.exitCode = exitCode;
}

main().catch((error: unknown) => {
  console.error(error instanceof Error ? error.message : String(error));
  process.exitCode = 1;
});
