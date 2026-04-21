export type ScopeVerdict = "in" | "out" | "unclear";

export type ScopeItem = {
  id: string;
  text: string;
};

export type RequestEntry = {
  id: string;
  clientText: string;
  verdict: ScopeVerdict;
  createdAt: number;
};

export type WorkspaceState = {
  projectName: string;
  vendorName: string;
  proposalRaw: string;
  scopeItems: ScopeItem[];
  requests: RequestEntry[];
  /** Last generated change order draft (optional cache) */
  lastChangeOrder: string;
};
