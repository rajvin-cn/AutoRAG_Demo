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
 * Every number is a real `count` from GET /api/v1/audit-log -- six cheap
 * `limit: 1` calls (one per category filter) rather than fetching all rows;
 * "Today" was dropped from scope because the real endpoint has no date
 * filter (see FilterBar.tsx), and computing it honestly would mean fetching
 * every row -- "Most Recent" (a real timestamp) is shown instead.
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
          total: all.count,
          security: guardrail.count + pii.count,
          deployments: deployments.count,
          rollbacks: rollbacks.count,
          piiRedactions: pii.count,
          policyViolations: costLimit.count,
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
