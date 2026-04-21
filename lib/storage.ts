import type { WorkspaceState } from "./types";

const KEY = "scopeline.workspace.v1";

const defaultState = (): WorkspaceState => ({
  projectName: "",
  vendorName: "",
  proposalRaw: "",
  scopeItems: [],
  requests: [],
  lastChangeOrder: "",
});

export function loadWorkspace(): WorkspaceState {
  if (typeof window === "undefined") return defaultState();
  try {
    const raw = window.localStorage.getItem(KEY);
    if (!raw) return defaultState();
    const parsed = JSON.parse(raw) as Partial<WorkspaceState>;
    return {
      ...defaultState(),
      ...parsed,
      vendorName: typeof parsed.vendorName === "string" ? parsed.vendorName : "",
      scopeItems: Array.isArray(parsed.scopeItems) ? parsed.scopeItems : [],
      requests: Array.isArray(parsed.requests) ? parsed.requests : [],
    };
  } catch {
    return defaultState();
  }
}

export function saveWorkspace(state: WorkspaceState): void {
  if (typeof window === "undefined") return;
  window.localStorage.setItem(KEY, JSON.stringify(state));
}
