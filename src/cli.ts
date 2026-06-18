#!/usr/bin/env node
import { readdir, readFile, stat } from "node:fs/promises";
import { join } from "node:path";
import { renderMermaid } from "./renderMermaid.js";
import { FlowchartSpec } from "./types.js";
import { validateFlowchart } from "./validate.js";

type Command = "validate" | "render" | "help";

async function main() {
  const [commandArg, ...fileArgs] = process.argv.slice(2);
  const command = normalizeCommand(commandArg);

  if (command === "help" || fileArgs.length === 0) {
    printHelp(commandArg && command !== "help" ? 1 : 0);
    return;
  }

  if (command === "validate") {
    await validateTargets(fileArgs);
    return;
  }

  if (command === "render") {
    if (fileArgs.length !== 1) {
      console.error("render expects exactly one FlowchartSpec file or - for stdin.");
      process.exitCode = 1;
      return;
    }

    const spec = await readSpec(fileArgs[0]);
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

async function validateTargets(targets: string[]) {
  if (targets.includes("-") && targets.length > 1) {
    console.error("stdin validation cannot be combined with file or directory targets.");
    process.exitCode = 1;
    return;
  }

  if (targets[0] === "-") {
    const spec = await readSpec("-");
    const ok = validateOne(spec, "stdin", false);
    if (!ok) process.exitCode = 1;
    return;
  }

  const files = (await Promise.all(targets.map((target) => collectFlowchartFiles(target)))).flat();

  if (files.length === 0) {
    console.error("No .flow.json files found.");
    process.exitCode = 1;
    return;
  }

  let allOk = true;
  const showFileOnSuccess = files.length > 1;

  for (const file of files) {
    const spec = await readSpec(file);
    if (!validateOne(spec, file, showFileOnSuccess)) {
      allOk = false;
    }
  }

  if (!allOk) process.exitCode = 1;
}

function validateOne(spec: unknown, source: string, showSourceOnSuccess: boolean) {
  const result = validateFlowchart(spec);
  for (const issue of result.issues) {
    const path = issue.path ? ` ${issue.path}` : "";
    console.error(`${source}: ${issue.severity.toUpperCase()} ${issue.code}${path}: ${issue.message}`);
  }

  if (result.ok) {
    console.log(showSourceOnSuccess ? `${source}: FlowchartSpec is valid.` : "FlowchartSpec is valid.");
  }

  return result.ok;
}

async function collectFlowchartFiles(target: string): Promise<string[]> {
  const targetStat = await stat(target);

  if (targetStat.isFile()) {
    return target.endsWith(".flow.json") ? [target] : [];
  }

  if (!targetStat.isDirectory()) {
    return [];
  }

  const entries = await readdir(target, { withFileTypes: true });
  const nested = await Promise.all(
    entries.map((entry) => {
      const child = join(target, entry.name);
      if (entry.isDirectory()) return collectFlowchartFiles(child);
      if (entry.isFile() && entry.name.endsWith(".flow.json")) return Promise.resolve([child]);
      return Promise.resolve([]);
    }),
  );

  return nested.flat().sort();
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
  flowchart-harness validate <file.flow.json|directory> [...]
  flowchart-harness render <file.flow.json>
  cat file.flow.json | flowchart-harness render -
  cat file.flow.json | flowchart-harness validate -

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
