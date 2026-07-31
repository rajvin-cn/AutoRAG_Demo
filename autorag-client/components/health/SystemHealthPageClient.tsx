"use client";

/**
 * System Health Dashboard — client container (Chapter 33). Focused live-only
 * scope (user-confirmed): everything shown is genuinely measured — the live
 * GET /health probe (use-system-health) plus the real pipeline count. Panels for
 * infrastructure / AI / DB / retrieval / resources / incidents were previously
 * NOT built because the platform exposed no per-service health endpoints.
 * That gap is now closed for Database/Redis/Prometheus/Grafana/MLflow via
 * GET /api/v1/health (use-deep-health) + ServiceStatusTable — still nothing
 * faked, every row traces to a real backend probe (CLAUDE.md Forbidden
 * Pattern #2).
 */

import { useMemo } from "react";

import { usePipelines } from "@/hooks/use-pipelines";
import { useSystemHealth } from "@/hooks/use-system-health";
import { useDeepHealth } from "@/hooks/use-deep-health";
import { activeAlerts, deriveOverallStatus, sessionUptime, STATUS_LABEL, formatLatency, formatUptime } from "@/lib/health";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { PlatformOverview } from "./PlatformOverview";
import { ServiceStatusTable } from "./ServiceStatusTable";
import { ApiHealthPanel } from "./ApiHealthPanel";

export function SystemHealthPageClient() {
  const {
    health,
    isOnline,
    latencyMs,
    lastCheckedAt,
    failStreak,
    totalChecks,
    successfulChecks,
    history,
    isInitialLoading,
    refresh,
  } = useSystemHealth();

  const { pipelines, isLoading: pipelinesLoading } = usePipelines();
  const { deepHealth, isLoading: deepHealthLoading, lastCheckedAt: deepHealthCheckedAt } = useDeepHealth();

  const status = useMemo(() => deriveOverallStatus(isOnline, failStreak), [isOnline, failStreak]);
  const uptime = useMemo(() => sessionUptime(successfulChecks, totalChecks), [successfulChecks, totalChecks]);
  const alerts = useMemo(() => activeAlerts(isOnline, failStreak), [isOnline, failStreak]);

  const activePipelines = pipelinesLoading
    ? null
    : pipelines.filter((p) => p.status === "ready").length;

  // Right-panel "System Overview" -- same real values HealthSummaryCards
  // used to render as a separate row below (direct product review's hero
  // redesign: "never duplicate content already shown below").
  const heroMetrics: WorkspaceHeroMetric[] = [
    {
      label: "Overall Health",
      value: STATUS_LABEL[status],
      tooltip: "The platform's aggregate status, derived from whether the backend is reachable and how many consecutive health checks have failed.",
    },
    {
      label: "Session Uptime",
      value: formatUptime(uptime),
      tooltip: "Percentage of health checks that succeeded during this browser session.",
    },
    {
      label: "API Latency",
      value: formatLatency(latencyMs),
      tooltip: "Response time of the most recent backend health check.",
    },
    {
      label: "Active Alerts",
      value: alerts,
      tooltip: "Number of health conditions currently requiring attention (e.g. the backend being offline or repeatedly failing checks).",
    },
  ];

  return (
    <div className="space-y-6">
      <WorkspaceHero
        category="System"
        title="System Health"
        description="Monitor the health of the AutoRAG platform and its supporting services. System Health provides real-time status for critical infrastructure, API responsiveness, and service availability. Auto-refreshes every 15 seconds."
        snapshotTitle="System Overview"
        metrics={heroMetrics}
      />

      {isInitialLoading && (
        <span className="text-xs text-text-3" aria-live="polite">
          Running first probe…
        </span>
      )}

      <PlatformOverview
        health={health}
        status={status}
        activePipelines={activePipelines}
        lastCheckedAt={lastCheckedAt}
      />

      <ServiceStatusTable
        deepHealth={deepHealth}
        isLoading={deepHealthLoading}
        frontendOnline={isOnline}
        backendVersion={health?.version ?? null}
        lastCheckedAt={deepHealthCheckedAt}
      />

      <ApiHealthPanel
        isOnline={isOnline}
        latencyMs={latencyMs}
        lastCheckedAt={lastCheckedAt}
        failStreak={failStreak}
        totalChecks={totalChecks}
        history={history}
        onRefresh={refresh}
      />
    </div>
  );
}
