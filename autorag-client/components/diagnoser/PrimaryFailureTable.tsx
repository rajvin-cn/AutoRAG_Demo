"use client";

/**
 * Primary Failure table (EPIC-03, 02-Aug-2026) -- item/severity/impact/confidence
 * at a glance, before the detailed Root Cause/Evidence sections below. Severity
 * and impact come from lib/score.ts's FAILURE_SEVERITY (rule-based, shared with
 * RecommendationList's priority column so they never disagree); confidence is
 * the real per-run value from GET /diagnose/{run_id} — null (not fabricated)
 * when Diagnoser hasn't produced one for this run yet.
 */

import { FAILURE_SEVERITY } from "@/lib/score";
import { FAILURE_CODE_INFO } from "@/types";
import type { FailureCode } from "@/types";

interface PrimaryFailureTableProps {
  code: FailureCode;
  confidence: number | null;
}

// Light-first badge convention (ADR-008/010) -- see RecommendationList.tsx's
// PRIORITY_BADGE for the same 02-Aug-2026 contrast fix (dark bg-*-900 chip +
// mid-tone *-600 text was unreadable in this app's light theme).
const SEVERITY_BADGE: Record<string, string> = {
  Critical: "bg-red-50 text-red-700",
  Moderate: "bg-amber-50 text-amber-700",
  Low: "bg-emerald-50 text-emerald-700",
};

export function PrimaryFailureTable({ code, confidence }: PrimaryFailureTableProps) {
  const info = FAILURE_CODE_INFO[code];
  const sev = FAILURE_SEVERITY[code];

  return (
    <div className="overflow-hidden rounded-xl border border-border bg-card">
      <table className="w-full text-left text-sm">
        <thead className="text-xs uppercase tracking-wide text-text-3">
          <tr className="border-b border-border">
            <th className="px-4 py-3 font-medium">Primary Failure</th>
            <th className="px-4 py-3 font-medium">Severity</th>
            <th className="px-4 py-3 font-medium">Impact</th>
            <th className="px-4 py-3 font-medium">Confidence</th>
          </tr>
        </thead>
        <tbody>
          <tr>
            <td className="px-4 py-3">
              <span className="font-mono text-xs text-red-500">{code}</span>{" "}
              <span className="font-semibold text-foreground">{info.label}</span>
            </td>
            <td className="px-4 py-3">
              <span className={`rounded-full px-2 py-0.5 text-xs font-bold ${SEVERITY_BADGE[sev.severity]}`}>
                {sev.severity}
              </span>
            </td>
            <td className="px-4 py-3 text-xs text-text-2">{sev.impact}</td>
            <td className="px-4 py-3 font-mono text-xs text-foreground">
              {confidence !== null ? `${Math.round(confidence * 100)}%` : "Not available"}
            </td>
          </tr>
        </tbody>
      </table>
    </div>
  );
}
