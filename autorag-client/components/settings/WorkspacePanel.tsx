"use client";

/**
 * /settings/workspace -- "Reset Workspace" (EPIC-05, VERSION_5_ROADMAP.md §
 * "EPIC-05 — Workspace Management"). Clears only session/UI state, never
 * touches the database: no pipeline/document/embedding/evaluation/
 * deployment/version/audit-log/golden-dataset row is ever deleted here.
 *
 * Honest scope note: this app has no global store holding "the retrieval
 * result currently shown on /retrieve" or "the diagnosis currently shown on
 * /diagnose" -- those live in each page's own component state (useState),
 * which already resets on every navigation/reload and can't be reached from
 * a Settings page. What this action can genuinely clear, and does:
 *   1. The React Query cache (components/providers/QueryProvider.tsx) --
 *      used by the Documents page's list/detail queries.
 *   2. `autorag.kb.recentSearches` (localStorage) -- Knowledge Base's recent
 *      semantic-search history.
 * It deliberately does NOT touch "theme" or the sidebar-collapsed
 * localStorage keys -- those are real user preferences, not ephemeral
 * results, and clearing them would be a data-loss surprise, not a reset.
 */

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { AlertTriangle, Check, RotateCcw } from "lucide-react";

import { SettingsCard } from "./SettingsCard";

const RECENT_SEARCHES_KEY = "autorag.kb.recentSearches";

export function WorkspacePanel() {
  const queryClient = useQueryClient();
  const [confirming, setConfirming] = useState(false);
  const [done, setDone] = useState(false);

  function handleReset() {
    queryClient.clear();
    window.localStorage.removeItem(RECENT_SEARCHES_KEY);
    setConfirming(false);
    setDone(true);
    setTimeout(() => setDone(false), 4000);
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-card-heading">Workspace</h2>
        <p className="mt-1 text-sm text-muted-foreground">
          Manage session and cached UI state for this browser.
        </p>
      </div>

      <SettingsCard
        title="Reset Workspace"
        description="Clears cached lists and search history so pages fetch fresh data next time you open them."
      >
        <ul className="mb-4 space-y-1.5 text-sm text-muted-foreground">
          <li>&bull; Cached document lists and other cached API responses</li>
          <li>&bull; Recent semantic-search history on the Knowledge Base page</li>
        </ul>
        <div className="mb-4 flex items-start gap-2 rounded-lg border border-border bg-accent/5 p-3 text-xs text-muted-foreground">
          <AlertTriangle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          <span>
            This never deletes data. No pipeline, document, embedding, evaluation, deployment,
            version, or audit-log record is affected — only cached results in this browser. Your
            theme and layout preferences are also unaffected.
          </span>
        </div>

        {!confirming ? (
          <button
            type="button"
            onClick={() => setConfirming(true)}
            className="inline-flex items-center gap-1.5 rounded-md border border-border bg-card px-4 py-2 text-sm font-medium text-foreground hover:bg-muted"
          >
            <RotateCcw className="h-4 w-4" aria-hidden="true" />
            Reset Workspace
          </button>
        ) : (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-sm text-foreground">Clear cached results and search history?</span>
            <button
              type="button"
              onClick={handleReset}
              className="rounded-md bg-orange-500 px-3 py-1.5 text-sm font-semibold text-white hover:bg-orange-600"
            >
              Confirm Reset
            </button>
            <button
              type="button"
              onClick={() => setConfirming(false)}
              className="rounded-md border border-border px-3 py-1.5 text-sm font-medium text-foreground hover:bg-muted"
            >
              Cancel
            </button>
          </div>
        )}

        {done && (
          <p role="status" className="mt-3 flex items-center gap-1.5 text-sm font-medium text-emerald-700">
            <Check className="h-4 w-4" aria-hidden="true" />
            Workspace reset — cached results cleared.
          </p>
        )}
      </SettingsCard>
    </div>
  );
}
