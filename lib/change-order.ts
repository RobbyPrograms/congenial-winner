import type { ScopeVerdict } from "./types";

export type ChangeOrderInput = {
  projectName: string;
  scopeSummary: string[];
  clientRequest: string;
  verdict: ScopeVerdict;
  proposedWork: string;
  estimateNote: string;
  vendorName: string;
};

export function buildChangeOrderText(input: ChangeOrderInput): string {
  const title = input.projectName.trim() || "Project";
  const today = new Date().toLocaleDateString(undefined, {
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const scopeBlock =
    input.scopeSummary.length > 0
      ? input.scopeSummary.map((s) => `• ${s}`).join("\n")
      : "• (Original scope items not listed — attach signed SOW.)";

  const verdictLine =
    input.verdict === "out"
      ? "This request is outside the agreed scope of work."
      : input.verdict === "unclear"
        ? "This request needs clarification before we can confirm scope."
        : "This request appears consistent with the current scope; if you intended an expansion, see below.";

  return [
    `CHANGE ORDER — ${title}`,
    `Date: ${today}`,
    "",
    "Background",
    "--------",
    "The following items were agreed as in-scope for the current engagement:",
    scopeBlock,
    "",
    "Client request (verbatim)",
    "-------------------------",
    input.clientRequest.trim() || "(No request text provided.)",
    "",
    "Scope determination",
    "--------------------",
    verdictLine,
    "",
    "Proposed additional work",
    "-------------------------",
    input.proposedWork.trim() || "(Describe deliverables, assumptions, and exclusions.)",
    "",
    "Estimate / timeline",
    "--------------------",
    input.estimateNote.trim() || "(Hours, fixed fee, or date range.)",
    "",
    "Approval",
    "--------",
    "Please reply to approve this change order. Work on the items above will begin after written approval.",
    "",
    `— ${input.vendorName.trim() || "[Your name / company]"}`,
  ].join("\n");
}
