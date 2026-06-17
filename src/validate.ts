import {
  FLOW_SYMBOL_KINDS,
  FlowEdge,
  FlowGroup,
  FlowNode,
  FlowchartSpec,
  ValidationIssue,
  ValidationOptions,
  ValidationResult,
} from "./types.js";

const VALID_ID_PATTERN = /^[A-Za-z][A-Za-z0-9_-]*$/;
const KNOWN_SYMBOLS = new Set<string>(FLOW_SYMBOL_KINDS);
const SPEC_FIELDS = new Set(["version", "title", "direction", "nodes", "edges", "groups"]);
const NODE_FIELDS = new Set(["id", "symbol", "label", "terminal", "io", "description"]);
const EDGE_FIELDS = new Set(["from", "to", "label"]);
const GROUP_FIELDS = new Set(["id", "kind", "label", "condition", "nodes", "entry", "exit"]);

const YES_LABELS = new Set(["yes", "y", "true", "t", "예", "네"]);
const NO_LABELS = new Set(["no", "n", "false", "f", "아니오", "아니요"]);

export function validateFlowchart(spec: unknown, options: ValidationOptions = {}): ValidationResult {
  const issues: ValidationIssue[] = [];
  const strict = options.strict ?? true;

  function issue(severity: ValidationIssue["severity"], code: string, message: string, path?: string) {
    issues.push({ severity, code, message, path });
  }

  if (!isRecord(spec)) {
    issue("error", "spec.invalid", "FlowchartSpec must be an object.");
    return result(issues);
  }

  validateKnownFields(spec, SPEC_FIELDS, "spec.additional_property", "", issue);

  if (spec.version !== "0.1") {
    issue("error", "spec.version", 'version must be "0.1".', "version");
  }

  if (!isNonEmptyString(spec.title)) {
    issue("error", "spec.title", "title must be a non-empty string.", "title");
  }

  if (spec.direction !== undefined && !["TD", "TB", "BT", "LR", "RL"].includes(String(spec.direction))) {
    issue("error", "spec.direction", "direction must be TD, TB, BT, LR, or RL.", "direction");
  }

  if (!Array.isArray(spec.nodes)) {
    issue("error", "nodes.invalid", "nodes must be an array.", "nodes");
    return result(issues);
  }

  if (!Array.isArray(spec.edges)) {
    issue("error", "edges.invalid", "edges must be an array.", "edges");
    return result(issues);
  }

  if (spec.groups !== undefined && !Array.isArray(spec.groups)) {
    issue("error", "groups.invalid", "groups must be an array when present.", "groups");
  }

  const nodes = spec.nodes as FlowNode[];
  const edges = spec.edges as FlowEdge[];
  const groups = Array.isArray(spec.groups) ? (spec.groups as FlowGroup[]) : [];
  const nodeById = new Map<string, FlowNode>();
  const incoming = new Map<string, FlowEdge[]>();
  const outgoing = new Map<string, FlowEdge[]>();

  nodes.forEach((node, index) => {
    const path = `nodes[${index}]`;
    if (!isRecord(node)) {
      issue("error", "node.invalid", "node must be an object.", path);
      return;
    }

    validateKnownFields(node, NODE_FIELDS, "node.additional_property", path, issue);

    if (!isNonEmptyString(node.id)) {
      issue("error", "node.id", "node id must be a non-empty string.", `${path}.id`);
    } else if (!VALID_ID_PATTERN.test(node.id)) {
      issue("error", "node.id_format", `node id "${node.id}" must match ${VALID_ID_PATTERN}.`, `${path}.id`);
    } else if (nodeById.has(node.id)) {
      issue("error", "node.duplicate_id", `duplicate node id "${node.id}".`, `${path}.id`);
    } else {
      nodeById.set(node.id, node);
      incoming.set(node.id, []);
      outgoing.set(node.id, []);
    }

    if (!isNonEmptyString(node.symbol) || !KNOWN_SYMBOLS.has(node.symbol)) {
      issue("error", "node.symbol", `node symbol must be one of: ${FLOW_SYMBOL_KINDS.join(", ")}.`, `${path}.symbol`);
    }

    if (node.symbol === "terminal" && node.terminal !== "start" && node.terminal !== "end") {
      issue("error", "node.terminal", 'terminal nodes must set terminal to "start" or "end".', `${path}.terminal`);
    }

    if (node.symbol !== "terminal" && node.terminal !== undefined) {
      issue("error", "node.terminal_extra", "terminal may only be set on terminal symbols.", `${path}.terminal`);
    }

    if (node.symbol === "input-output" && node.io === undefined) {
      issue("error", "node.io", 'input-output nodes must set io to "input", "output", or "input-output".', `${path}.io`);
    }

    if (node.symbol === "input-output" && node.io !== undefined && !["input", "output", "input-output"].includes(String(node.io))) {
      issue("error", "node.io", 'io must be "input", "output", or "input-output".', `${path}.io`);
    }

    if (node.symbol !== "input-output" && node.io !== undefined) {
      issue("error", "node.io_extra", "io may only be set on input-output symbols.", `${path}.io`);
    }

    if (!isNonEmptyString(node.label)) {
      issue("error", "node.label", "node label must be a non-empty string.", `${path}.label`);
    }
  });

  edges.forEach((edge, index) => {
    const path = `edges[${index}]`;
    if (!isRecord(edge)) {
      issue("error", "edge.invalid", "edge must be an object.", path);
      return;
    }

    validateKnownFields(edge, EDGE_FIELDS, "edge.additional_property", path, issue);

    if (!isNonEmptyString(edge.from) || !nodeById.has(edge.from)) {
      issue("error", "edge.from", `edge from "${String(edge.from)}" does not reference a node.`, `${path}.from`);
    }

    if (!isNonEmptyString(edge.to) || !nodeById.has(edge.to)) {
      issue("error", "edge.to", `edge to "${String(edge.to)}" does not reference a node.`, `${path}.to`);
    }

    if (isNonEmptyString(edge.from) && isNonEmptyString(edge.to) && nodeById.has(edge.from) && nodeById.has(edge.to)) {
      outgoing.get(edge.from)?.push(edge);
      incoming.get(edge.to)?.push(edge);
    }

    if (edge.label !== undefined && typeof edge.label !== "string") {
      issue("error", "edge.label", "edge label must be a string when present.", `${path}.label`);
    }
  });

  const startNodes = nodes.filter((node) => node.symbol === "terminal" && node.terminal === "start");
  const endNodes = nodes.filter((node) => node.symbol === "terminal" && node.terminal === "end");

  if (startNodes.length === 0) {
    issue("error", "graph.start_missing", "graph must contain at least one start node.");
  }

  if (endNodes.length === 0) {
    issue("error", "graph.end_missing", "graph must contain at least one end node.");
  }

  for (const node of nodes) {
    const inEdges = incoming.get(node.id) ?? [];
    const outEdges = outgoing.get(node.id) ?? [];

    if (node.symbol === "terminal" && node.terminal === "start" && inEdges.length > 0) {
      issue("error", "terminal.start_incoming", `start terminal "${node.id}" must not have incoming edges.`);
    }

    if (node.symbol === "terminal" && node.terminal === "end" && outEdges.length > 0) {
      issue("error", "terminal.end_outgoing", `end terminal "${node.id}" must not have outgoing edges.`);
    }

    if (node.symbol === "decision") {
      validateDecision(node, outEdges, issue, strict);
    }

    if (!(node.symbol === "terminal" && (node.terminal === "start" || node.terminal === "end")) && inEdges.length === 0 && outEdges.length === 0) {
      issue("error", "node.isolated", `node "${node.id}" is isolated.`);
    }
  }

  validateGroups(groups, nodeById, issue);
  validateReachability(startNodes, outgoing, nodeById, issue);

  return result(issues);
}

function validateDecision(
  node: FlowNode,
  outEdges: FlowEdge[],
  issue: (severity: ValidationIssue["severity"], code: string, message: string, path?: string) => void,
  strict: boolean,
) {
  if (outEdges.length < 2) {
    issue("error", "decision.outgoing", `decision node "${node.id}" must have at least two outgoing edges.`);
    return;
  }

  const unlabeled = outEdges.filter((edge) => !isNonEmptyString(edge.label));
  if (unlabeled.length > 0) {
    issue("error", "decision.edge_label", `decision node "${node.id}" must label every outgoing edge.`);
  }

  const labels = outEdges.map((edge) => normalizeBranchLabel(edge.label));
  const hasYes = labels.some((label) => YES_LABELS.has(label));
  const hasNo = labels.some((label) => NO_LABELS.has(label));

  if (strict && (!hasYes || !hasNo)) {
    issue(
      "warning",
      "decision.branch_pair",
      `decision node "${node.id}" should include complementary yes/no, true/false, or 예/아니오 branches.`,
    );
  }
}

function validateGroups(
  groups: FlowGroup[],
  nodeById: Map<string, FlowNode>,
  issue: (severity: ValidationIssue["severity"], code: string, message: string, path?: string) => void,
) {
  const groupIds = new Set<string>();

  groups.forEach((group, index) => {
    const path = `groups[${index}]`;
    if (!isRecord(group)) {
      issue("error", "group.invalid", "group must be an object.", path);
      return;
    }

    validateKnownFields(group, GROUP_FIELDS, "group.additional_property", path, issue);

    if (!isNonEmptyString(group.id)) {
      issue("error", "group.id", "group id must be a non-empty string.", `${path}.id`);
    } else if (!VALID_ID_PATTERN.test(group.id)) {
      issue("error", "group.id_format", `group id "${group.id}" must match ${VALID_ID_PATTERN}.`, `${path}.id`);
    } else if (groupIds.has(group.id)) {
      issue("error", "group.duplicate_id", `duplicate group id "${group.id}".`, `${path}.id`);
    } else {
      groupIds.add(group.id);
    }

    if (group.kind !== "loop") {
      issue("error", "group.kind", 'group kind must be "loop".', `${path}.kind`);
    }

    if (!isNonEmptyString(group.label)) {
      issue("error", "group.label", "group label must be a non-empty string.", `${path}.label`);
    }

    if (!isNonEmptyString(group.condition)) {
      issue("error", "group.condition", "loop group condition must be a non-empty string.", `${path}.condition`);
    }

    if (!Array.isArray(group.nodes) || group.nodes.length === 0) {
      issue("error", "group.nodes", "loop group must contain at least one node id.", `${path}.nodes`);
    } else {
      const groupNodeIds = new Set<string>();
      group.nodes.forEach((nodeId, nodeIndex) => {
        if (!isNonEmptyString(nodeId) || !nodeById.has(nodeId)) {
          issue("error", "group.node_ref", `group node "${String(nodeId)}" does not reference a node.`, `${path}.nodes[${nodeIndex}]`);
        } else if (groupNodeIds.has(nodeId)) {
          issue("error", "group.duplicate_node", `group node "${nodeId}" is listed more than once.`, `${path}.nodes[${nodeIndex}]`);
        } else {
          groupNodeIds.add(nodeId);
        }
      });

      for (const field of ["entry", "exit"] as const) {
        if (isNonEmptyString(group[field]) && !groupNodeIds.has(group[field])) {
          issue("error", `group.${field}_outside`, `group ${field} must be one of the group nodes.`, `${path}.${field}`);
        }
      }
    }

    for (const field of ["entry", "exit"] as const) {
      if (group[field] !== undefined && (!isNonEmptyString(group[field]) || !nodeById.has(group[field]))) {
        issue("error", `group.${field}`, `group ${field} must reference a node when present.`, `${path}.${field}`);
      }
    }
  });
}

function validateKnownFields(
  record: Record<string, unknown>,
  allowedFields: Set<string>,
  code: string,
  path: string,
  issue: (severity: ValidationIssue["severity"], code: string, message: string, path?: string) => void,
) {
  for (const key of Object.keys(record)) {
    if (!allowedFields.has(key)) {
      const fieldPath = path ? `${path}.${key}` : key;
      issue("error", code, `unknown property "${key}" is not allowed.`, fieldPath);
    }
  }
}

function validateReachability(
  startNodes: FlowNode[],
  outgoing: Map<string, FlowEdge[]>,
  nodeById: Map<string, FlowNode>,
  issue: (severity: ValidationIssue["severity"], code: string, message: string, path?: string) => void,
) {
  if (startNodes.length === 0) return;

  const visited = new Set<string>();
  const stack = startNodes.map((node) => node.id);

  while (stack.length > 0) {
    const id = stack.pop();
    if (!id || visited.has(id)) continue;
    visited.add(id);

    for (const edge of outgoing.get(id) ?? []) {
      stack.push(edge.to);
    }
  }

  for (const nodeId of nodeById.keys()) {
    if (!visited.has(nodeId)) {
      issue("error", "node.unreachable", `node "${nodeId}" is not reachable from any start node.`);
    }
  }
}

function normalizeBranchLabel(label: unknown) {
  return String(label ?? "").trim().toLowerCase();
}

function result(issues: ValidationIssue[]): ValidationResult {
  return {
    ok: !issues.some((issue) => issue.severity === "error"),
    issues,
  };
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "string" && value.trim().length > 0;
}
