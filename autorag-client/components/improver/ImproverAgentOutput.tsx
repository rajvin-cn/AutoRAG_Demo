"use client";

import type { ImprovementResponse, ImproverCandidate } from "@/types";
import { ApplyImprovementButton } from "@/components/improver/ApplyImprovementButton";

interface ImproverAgentOutputProps {
  improvement: ImprovementResponse;
  pipelineId: string;
  onApplied?: () => void;
}

/**
 * Real backend Improver Agent output (Part E, 12-Jul-2026; rewritten Step 3
 * of ADR-013, 07-Aug-2026) — GET /improve/{run_id}.
 *
 * This is now the PRIMARY recommendation view for the Improver Workspace --
 * previously it was a secondary table alongside a separate client-side
 * derivation (lib/variant.ts's deriveProposedConfig()) that tuned a
 * different, non-canonical config schema. ADR-013 Steps 1-2 unified the
 * schema; this component now renders the real backend candidates directly,
 * field-by-field against the pipeline's real current_config -- no
 * translation, no aliasing, no client-side guessing about what changed.
 *
 * score_type is always "estimated" here -- the Improver's deterministic
 * heuristic (_SCORE_DELTA_ESTIMATES), never a live re-evaluation of the
 * candidate config. reason/trade_offs are real text improver_node computed
 * (never fabricated here) -- see app/graph/nodes/improver.py's
 * _VARIANT_RATIONALE/_KNOWN_TRADEOFFS. A candidate persisted before Step 3
 * shipped has reason/trade_offs = null, rendered honestly as "Not available
 * for this run", never invented after the fact.
 */
export function ImproverAgentOutput({ improvement, pipelineId, onApplied }: ImproverAgentOutputProps) {
  if (!improvement.candidates || improvement.candidates.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card p-6 text-center">
        <p className="text-sm font-semibold text-text-2">No optimization recommendations available</p>
        <p className="mt-1 text-xs text-text-3">
          No configuration changes are recommended because no evaluation evidence or optimization
          opportunities were found for the selected run. {improvement.message}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {improvement.candidates.map((c) => (
        <CandidateCard
          key={c.candidate_id}
          candidate={c}
          currentConfig={improvement.current_config}
          pipelineId={pipelineId}
          runId={improvement.run_id}
          onApplied={onApplied}
        />
      ))}
    </div>
  );
}

function CandidateCard({
  candidate: c,
  currentConfig,
  pipelineId,
  runId,
  onApplied,
}: {
  candidate: ImproverCandidate;
  currentConfig: Record<string, unknown> | null;
  pipelineId: string;
  runId: string;
  onApplied?: () => void;
}) {
  const changedFields = c.changed_fields ?? [];

  return (
    <div
      className={`rounded-xl border bg-card p-5 ${c.selected ? "border-accent" : "border-border"}`}
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <p className="font-mono text-xs text-text-3">{c.candidate_id.slice(0, 8)}</p>
            {c.selected && (
              <span
                className="rounded-full px-2 py-0.5 text-xs font-medium"
                style={{ backgroundColor: "#F5F3FF", color: "#8B5CF6" }}
                title="Selected by the Improver's heuristic, not a live re-evaluation"
              >
                Selected (Estimated)
              </span>
            )}
          </div>
          {c.reason ? (
            <p className="mt-1.5 max-w-2xl text-sm text-foreground">{c.reason}</p>
          ) : (
            <p className="mt-1.5 text-sm text-text-3">Reason not available for this run.</p>
          )}
        </div>
        <ApplyImprovementButton
          pipelineId={pipelineId}
          runId={runId}
          variantId={c.candidate_id}
          onApplied={onApplied}
        />
      </div>

      {/* Current -> Proposed, one row per field this candidate's delta
          actually touched -- real diff against the pipeline's live
          current_config, never a fabricated "before" value. */}
      {changedFields.length > 0 && (
        <div className="mt-4 overflow-hidden rounded-lg border border-border">
          <table className="w-full text-left text-sm">
            <thead className="bg-accent/5 text-xs uppercase tracking-wide text-text-3">
              <tr>
                <th className="px-3 py-2 font-medium">Field</th>
                <th className="px-3 py-2 font-medium">Current</th>
                <th className="px-3 py-2 font-medium">Proposed</th>
              </tr>
            </thead>
            <tbody>
              {changedFields.map((field) => (
                <tr key={field} className="border-t border-border/60">
                  <td className="px-3 py-2 font-mono text-xs text-text-3">{field}</td>
                  <td className="px-3 py-2 font-mono text-text-2">
                    {formatFieldValue(currentConfig?.[field])}
                  </td>
                  <td className="px-3 py-2 font-mono font-medium text-foreground">
                    {formatFieldValue(c.config?.[field])}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-text-3">Expected Impact</p>
          <p className="mt-1 text-sm text-foreground">
            {c.score_delta >= 0 ? "+" : ""}
            {c.score_delta.toFixed(3)} Unified Score{" "}
            <span className="text-xs text-text-3">(estimated, not measured)</span>
          </p>
        </div>
        <div>
          <p className="text-xs font-medium uppercase tracking-wide text-text-3">Trade-off</p>
          {c.trade_offs && c.trade_offs.length > 0 ? (
            <ul className="mt-1 space-y-0.5 text-sm text-text-2">
              {c.trade_offs.map((t) => (
                <li key={t}>• {t}</li>
              ))}
            </ul>
          ) : (
            <p className="mt-1 text-sm text-text-3">No known trade-off for this change.</p>
          )}
        </div>
      </div>
    </div>
  );
}

function formatFieldValue(value: unknown): string {
  if (value === undefined || value === null) return "—";
  if (typeof value === "boolean") return value ? "Enabled" : "Disabled";
  return String(value);
}
