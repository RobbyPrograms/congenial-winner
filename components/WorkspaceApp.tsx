"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { buildChangeOrderText } from "@/lib/change-order";
import { newId } from "@/lib/id";
import { loadWorkspace, saveWorkspace } from "@/lib/storage";
import type { RequestEntry, ScopeItem, ScopeVerdict } from "@/lib/types";

function bulletsFromProposal(raw: string): ScopeItem[] {
  const lines = raw
    .split(/\r?\n/)
    .map((l) => l.replace(/^[\s•\-*]+/, "").trim())
    .filter(Boolean);
  return lines.map((text) => ({ id: newId(), text }));
}

export function WorkspaceApp() {
  const [mounted, setMounted] = useState(false);
  const [projectName, setProjectName] = useState("");
  const [vendorName, setVendorName] = useState("");
  const [proposalRaw, setProposalRaw] = useState("");
  const [scopeItems, setScopeItems] = useState<ScopeItem[]>([]);
  const [requests, setRequests] = useState<RequestEntry[]>([]);
  const [clientAsk, setClientAsk] = useState("");
  const [proposedWork, setProposedWork] = useState("");
  const [estimateNote, setEstimateNote] = useState("");
  const [draft, setDraft] = useState("");
  const [toast, setToast] = useState<string | null>(null);

  useEffect(() => {
    const w = loadWorkspace();
    setProjectName(w.projectName);
    setVendorName(w.vendorName);
    setProposalRaw(w.proposalRaw);
    setScopeItems(w.scopeItems);
    setRequests(w.requests);
    setDraft(w.lastChangeOrder);
    setMounted(true);
  }, []);

  useEffect(() => {
    if (!mounted) return;
    saveWorkspace({
      projectName,
      vendorName,
      proposalRaw,
      scopeItems,
      requests,
      lastChangeOrder: draft,
    });
  }, [mounted, projectName, vendorName, proposalRaw, scopeItems, requests, draft]);

  const scopeSummary = useMemo(
    () => scopeItems.map((s) => s.text).filter((t) => t.trim().length > 0),
    [scopeItems],
  );

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast(null), 2200);
  };

  const onPullScope = () => {
    const next = bulletsFromProposal(proposalRaw);
    if (next.length === 0) {
      showToast("Paste proposal text with line breaks first.");
      return;
    }
    setScopeItems(next);
    showToast(`Pulled ${next.length} scope lines.`);
  };

  const updateScopeItem = (id: string, text: string) => {
    setScopeItems((prev) => prev.map((s) => (s.id === id ? { ...s, text } : s)));
  };

  const removeScopeItem = (id: string) => {
    setScopeItems((prev) => prev.filter((s) => s.id !== id));
  };

  const addScopeItem = () => {
    setScopeItems((prev) => [...prev, { id: newId(), text: "" }]);
  };

  const recordVerdict = (verdict: ScopeVerdict) => {
    const text = clientAsk.trim();
    if (!text) {
      showToast("Paste the client request first.");
      return;
    }
    const entry: RequestEntry = {
      id: newId(),
      clientText: text,
      verdict,
      createdAt: Date.now(),
    };
    setRequests((prev) => [entry, ...prev]);

    const pw =
      verdict === "out"
        ? "Additional work: [describe deliverables]. Excludes: [hosting, content, third-party licenses]."
        : verdict === "unclear"
          ? "Clarifying questions:\n1) …\n2) …\nOnce confirmed, we will either proceed under current scope or issue a change order."
          : "This appears covered by existing scope as written. If you want to expand beyond that, reply with specifics and we will confirm or propose a change order.";
    const en =
      verdict === "out"
        ? "Estimate: [X hours @ $Y/hr] or fixed fee $[Z]. Earliest start: [date]."
        : verdict === "unclear"
          ? "Pending clarification — no estimate yet."
          : "N/A — in scope unless clarified otherwise.";

    setProposedWork(pw);
    setEstimateNote(en);
    setDraft(
      buildChangeOrderText({
        projectName,
        scopeSummary,
        clientRequest: text,
        verdict,
        proposedWork: pw,
        estimateNote: en,
        vendorName,
      }),
    );
  };

  const regenerateDraft = () => {
    const last = requests[0];
    if (!last) {
      showToast("Triage a client request first.");
      return;
    }
    setDraft(
      buildChangeOrderText({
        projectName,
        scopeSummary,
        clientRequest: last.clientText,
        verdict: last.verdict,
        proposedWork,
        estimateNote,
        vendorName,
      }),
    );
    showToast("Draft refreshed.");
  };

  const copyDraft = async () => {
    try {
      await navigator.clipboard.writeText(draft);
      showToast("Copied to clipboard.");
    } catch {
      showToast("Copy failed — select text manually.");
    }
  };

  const resetAll = () => {
    if (!window.confirm("Clear all ScopeLine data in this browser?")) return;
    setProjectName("");
    setVendorName("");
    setProposalRaw("");
    setScopeItems([]);
    setRequests([]);
    setClientAsk("");
    setProposedWork("");
    setEstimateNote("");
    setDraft("");
    saveWorkspace({
      projectName: "",
      vendorName: "",
      proposalRaw: "",
      scopeItems: [],
      requests: [],
      lastChangeOrder: "",
    });
    showToast("Workspace cleared.");
  };

  if (!mounted) {
    return (
      <div className="mx-auto max-w-5xl px-4 py-16 text-slate-400">
        Loading workspace…
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-5xl px-4 pb-24 pt-8">
      <header className="mb-10 flex flex-wrap items-center justify-between gap-4 border-b border-slate-800 pb-6">
        <div>
          <Link
            href="/"
            className="text-sm font-medium text-amber-400/90 hover:text-amber-300"
          >
            ← ScopeLine
          </Link>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-white">
            Workspace
          </h1>
          <p className="mt-1 text-sm text-slate-400">
            Everything saves in your browser (localStorage). No account yet.
          </p>
        </div>
        <button
          type="button"
          onClick={resetAll}
          className="rounded-lg border border-slate-700 bg-ink-900 px-3 py-2 text-sm text-slate-300 hover:border-slate-500"
        >
          Clear data
        </button>
      </header>

      {toast ? (
        <div className="fixed bottom-6 right-6 z-50 rounded-lg border border-amber-500/40 bg-ink-900 px-4 py-2 text-sm text-amber-100 shadow-lg">
          {toast}
        </div>
      ) : null}

      <section className="mb-10 grid gap-4 sm:grid-cols-2">
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Project name
          </span>
          <input
            className="mt-1 w-full rounded-lg border border-slate-700 bg-ink-900 px-3 py-2 text-sm text-white outline-none ring-amber-500/0 focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20"
            value={projectName}
            onChange={(e) => setProjectName(e.target.value)}
            placeholder="e.g. Acme marketing site rebuild"
          />
        </label>
        <label className="block">
          <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
            Your name / studio
          </span>
          <input
            className="mt-1 w-full rounded-lg border border-slate-700 bg-ink-900 px-3 py-2 text-sm text-white outline-none focus:border-amber-500/50 focus:ring-2 focus:ring-amber-500/20"
            value={vendorName}
            onChange={(e) => setVendorName(e.target.value)}
            placeholder="Appears on change orders"
          />
        </label>
      </section>

      <section className="mb-12 rounded-2xl border border-slate-800 bg-ink-900/60 p-6 shadow-xl shadow-black/20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">1. Capture scope</h2>
            <p className="mt-1 text-sm text-slate-400">
              Paste your proposal or SOW. We turn line breaks into editable bullets.
            </p>
          </div>
          <button
            type="button"
            onClick={onPullScope}
            className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-amber-400"
          >
            Pull scope lines
          </button>
        </div>
        <textarea
          className="mt-4 h-40 w-full resize-y rounded-xl border border-slate-700 bg-ink-950 p-4 font-mono text-sm text-slate-200 outline-none focus:border-amber-500/40"
          value={proposalRaw}
          onChange={(e) => setProposalRaw(e.target.value)}
          placeholder="Paste bullet list or numbered deliverables from your proposal…"
        />
        <div className="mt-6">
          <h3 className="text-sm font-medium text-slate-300">In-scope bullets</h3>
          <ul className="mt-3 space-y-2">
            {scopeItems.map((item) => (
              <li key={item.id} className="flex gap-2">
                <span className="mt-2 text-amber-500/80">•</span>
                <input
                  className="flex-1 rounded-lg border border-slate-800 bg-ink-950 px-3 py-2 text-sm text-white outline-none focus:border-amber-500/40"
                  value={item.text}
                  onChange={(e) => updateScopeItem(item.id, e.target.value)}
                />
                <button
                  type="button"
                  onClick={() => removeScopeItem(item.id)}
                  className="rounded-lg px-2 text-sm text-slate-500 hover:bg-slate-800 hover:text-slate-300"
                  aria-label="Remove line"
                >
                  ✕
                </button>
              </li>
            ))}
          </ul>
          <button
            type="button"
            onClick={addScopeItem}
            className="mt-3 text-sm text-amber-400/90 hover:text-amber-300"
          >
            + Add scope line
          </button>
        </div>
      </section>

      <section className="mb-12 rounded-2xl border border-slate-800 bg-ink-900/60 p-6 shadow-xl shadow-black/20">
        <h2 className="text-lg font-semibold text-white">2. Triage a client ask</h2>
        <p className="mt-1 text-sm text-slate-400">
          Paste Slack or email verbatim. Log a decision in one click.
        </p>
        <textarea
          className="mt-4 h-32 w-full resize-y rounded-xl border border-slate-700 bg-ink-950 p-4 text-sm text-slate-200 outline-none focus:border-amber-500/40"
          value={clientAsk}
          onChange={(e) => setClientAsk(e.target.value)}
          placeholder="Client: “Can we also…”"
        />
        <div className="mt-4 flex flex-wrap gap-2">
          {(
            [
              ["in", "In scope", "bg-emerald-600/90 hover:bg-emerald-500"],
              ["out", "Out of scope", "bg-rose-600/90 hover:bg-rose-500"],
              ["unclear", "Unclear", "bg-slate-600 hover:bg-slate-500"],
            ] as const
          ).map(([key, label, cls]) => (
            <button
              key={key}
              type="button"
              onClick={() => recordVerdict(key)}
              className={`rounded-lg px-4 py-2 text-sm font-semibold text-white ${cls}`}
            >
              {label}
            </button>
          ))}
        </div>
      </section>

      <section className="rounded-2xl border border-slate-800 bg-ink-900/60 p-6 shadow-xl shadow-black/20">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-semibold text-white">
              3. Change order / reply draft
            </h2>
            <p className="mt-1 text-sm text-slate-400">
              Edit the middle sections, then copy into email or Doc.
            </p>
          </div>
          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={regenerateDraft}
              className="rounded-lg border border-slate-600 px-3 py-2 text-sm text-slate-200 hover:bg-slate-800"
            >
              Refresh from edits
            </button>
            <button
              type="button"
              onClick={copyDraft}
              className="rounded-lg bg-amber-500 px-4 py-2 text-sm font-semibold text-ink-950 hover:bg-amber-400"
            >
              Copy draft
            </button>
          </div>
        </div>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Proposed work / clarification
            </span>
            <textarea
              className="mt-1 h-48 w-full resize-y rounded-xl border border-slate-700 bg-ink-950 p-3 font-mono text-xs leading-relaxed text-slate-200 outline-none focus:border-amber-500/40"
              value={proposedWork}
              onChange={(e) => setProposedWork(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
              Estimate / timeline
            </span>
            <textarea
              className="mt-1 h-48 w-full resize-y rounded-xl border border-slate-700 bg-ink-950 p-3 font-mono text-xs leading-relaxed text-slate-200 outline-none focus:border-amber-500/40"
              value={estimateNote}
              onChange={(e) => setEstimateNote(e.target.value)}
            />
          </label>
        </div>
        <pre className="mt-4 max-h-[28rem] overflow-auto whitespace-pre-wrap rounded-xl border border-slate-800 bg-black/40 p-4 font-mono text-xs leading-relaxed text-slate-300">
          {draft || "Triage a client ask to generate a draft."}
        </pre>
      </section>

      {requests.length > 0 ? (
        <section className="mt-10 rounded-2xl border border-dashed border-slate-700 p-6">
          <h2 className="text-sm font-semibold uppercase tracking-wide text-slate-500">
            Recent decisions
          </h2>
          <ul className="mt-3 space-y-3">
            {requests.slice(0, 8).map((r) => (
              <li
                key={r.id}
                className="rounded-lg border border-slate-800 bg-ink-950/80 p-3 text-sm text-slate-300"
              >
                <span
                  className={
                    r.verdict === "in"
                      ? "text-emerald-400"
                      : r.verdict === "out"
                        ? "text-rose-400"
                        : "text-amber-200/80"
                  }
                >
                  {r.verdict === "in"
                    ? "IN"
                    : r.verdict === "out"
                      ? "OUT"
                      : "UNCLEAR"}
                </span>
                <span className="mx-2 text-slate-600">·</span>
                <span className="text-slate-500">
                  {new Date(r.createdAt).toLocaleString()}
                </span>
                <p className="mt-2 text-slate-200">{r.clientText}</p>
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
