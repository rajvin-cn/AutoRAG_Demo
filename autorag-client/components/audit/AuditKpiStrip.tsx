"use client";

import { useEffect, useState } from "react";

import { apiClient } from "@/services/api-client";
import { relativeTime } from "@/lib/format";
import type { WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";

interface AuditKpiState {
  total: number | null;
  security: number | null;
  deployments: number | null;
  rollbacks: number | null;
  piiRedactions: number | null;
  policyViolations: number | null;
  mostRecent: string | null;
}

/**
 * Real audit KPIs (25-Jul-2026, capability-first polish pass; 31-Jul-2026:
 * lifted out of a standalone StatCard strip into this hook so the
 * WorkspaceHero's "Activity Summary" panel is the one place these render).
 * Every number is a real `total_count` from GET /api/v1/audit-log -- six
 * cheap `limit: 1` calls (one per category filter) rather than fetching all
 * rows; "Today" was dropped from scope because the real endpoint has no date
 * filter (see FilterBar.tsx), and computing it honestly would mean fetching
 * every row -- "Most Recent" (a real timestamp) is shown instead.
 *
 * 07-Aug-2026 fix: this previously read `.count`, which the backend defines
 * as `len(entries)` (this page's row count) -- with `limit: 1` that's always
 * 0 or 1, so every KPI here silently undercounted real data (found live:
 * "Total Events: 1" against a real 25-row table). `total_count` is a real
 * `COUNT(*)` from the backend, independent of `limit`.
 */
export function useAuditKpiMetrics(): { metrics: WorkspaceHeroMetric[]; loading: boolean } {
  const [state, setState] = useState<AuditKpiState>({
    total: null,
    security: null,
    deployments: null,
    rollbacks: null,
    piiRedactions: null,
    policyViolations: null,
    mostRecent: null,
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    setLoading(true);

    Promise.all([
      apiClient.listAuditLog({ limit: 1 }),
      apiClient.listAuditLog({ event_type: "guardrail_blocked", limit: 1 }),
      apiClient.listAuditLog({ event_type: "pii_redacted", limit: 1 }),
      apiClient.listAuditLog({ event_type: "deploy_completed", limit: 1 }),
      apiClient.listAuditLog({ event_type: "rollback_triggered", limit: 1 }),
      apiClient.listAuditLog({ event_type: "cost_limit_exceeded", limit: 1 }),
    ])
      .then(([all, guardrail, pii, deployments, rollbacks, costLimit]) => {
        if (!mounted) return;
        setState({
          total: all.total_count,
          security: guardrail.total_count + pii.total_count,
          deployments: deployments.total_count,
          rollbacks: rollbacks.total_count,
          piiRedactions: pii.total_count,
          policyViolations: costLimit.total_count,
          mostRecent: all.items[0]?.created_at ?? null,
        });
      })
      .catch(() => {
        if (mounted) {
          setState({
            total: null,
            security: null,
            deployments: null,
            rollbacks: null,
            piiRedactions: null,
            policyViolations: null,
            mostRecent: null,
          });
        }
      })
      .finally(() => {
        if (mounted) setLoading(false);
      });

    return () => {
      mounted = false;
    };
  }, []);

  const v = (val: number | null) => (loading || val === null ? "—" : val);

  return {
    loading,
    metrics: [
      { label: "Total Events", value: v(state.total) },
      { label: "Deployments", value: v(state.deployments) },
      { label: "Rollbacks", value: v(state.rollbacks) },
      { label: "Security Events", value: v(state.security) },
      { label: "PII Redactions", value: v(state.piiRedactions) },
      { label: "Policy Violations", value: v(state.policyViolations) },
      { label: "Most Recent", value: loading || !state.mostRecent ? "—" : relativeTime(state.mostRecent) },
    ],
  };
}
