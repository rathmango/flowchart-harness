export const FLOW_NODE_ROLES = [
  "start",
  "end",
  "prepare",
  "input",
  "output",
  "process",
  "decision",
  "loop",
] as const;

export type FlowNodeRole = (typeof FLOW_NODE_ROLES)[number];

export type FlowDirection = "TD" | "TB" | "BT" | "LR" | "RL";

export type FlowNode = {
  id: string;
  role: FlowNodeRole;
  label: string;
  description?: string;
};

export type FlowEdge = {
  from: string;
  to: string;
  label?: string;
};

export type FlowGroup = {
  id: string;
  kind: "loop";
  label: string;
  condition: string;
  nodes: string[];
  entry?: string;
  exit?: string;
};

export type FlowchartSpec = {
  version: "0.1";
  title: string;
  direction?: FlowDirection;
  nodes: FlowNode[];
  edges: FlowEdge[];
  groups?: FlowGroup[];
};

export type ValidationSeverity = "error" | "warning";

export type ValidationIssue = {
  severity: ValidationSeverity;
  code: string;
  message: string;
  path?: string;
};

export type ValidationResult = {
  ok: boolean;
  issues: ValidationIssue[];
};

export type ValidationOptions = {
  strict?: boolean;
};

export type RenderMermaidOptions = {
  validate?: boolean;
  includeStyles?: boolean;
};
