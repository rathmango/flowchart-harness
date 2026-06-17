export const FLOW_SYMBOL_KINDS = [
  "terminal",
  "preparation",
  "input-output",
  "process",
  "decision",
  "predefined-process",
  "connector",
  "off-page-connector",
  "document",
  "manual-input",
  "manual-operation",
  "data-storage",
  "annotation",
] as const;

export type FlowSymbolKind = (typeof FLOW_SYMBOL_KINDS)[number];
export type TerminalKind = "start" | "end";
export type InputOutputKind = "input" | "output" | "input-output";

export type FlowDirection = "TD" | "TB" | "BT" | "LR" | "RL";

export type FlowNode = {
  id: string;
  symbol: FlowSymbolKind;
  label: string;
  terminal?: TerminalKind;
  io?: InputOutputKind;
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
