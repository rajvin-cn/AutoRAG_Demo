import { DEPLOY_GATE } from "@/lib/score";
import { LATENCY_SLA_MS, type ObserverAlert, type ObserverKPIs } from "@/lib/observer";
import type { AIInsight, AIInsightFinding } from "@/lib/ai-insights";

/**
 * Observer Dashboard's AI Insights (v4.0) -- summarizes the same
 * `ObserverKPIs`/`ObserverAlert[]` the page already renders (Fleet Overview
 * tiles, Alert Center). Pure function, no new data fetch.
 */
export function deriveObserverInsights(kpis: ObserverKPIs, alerts: ObserverAlert[]): AIInsight | null {
  if (kpis.monitoredCount === 0) return null;

  const findings: AIInsightFinding[] = [];
  const critical = alerts.filter((a) => a.severity === "critical").length;
  const warning = alerts.filter((a) => a.severity === "warning").length;

  if (alerts.length === 0) {
    findings.push({ text: "No active production alerts across monitored pipelines.", tone: "positive" });
  } else {
    if (critical > 0) findings.push({ text: `${critical} critical alert${critical === 1 ? "" : "s"} detected.`, tone: "warning" });
    if (warning > 0) findings.push({ text: `${warning} warning-level alert${warning === 1 ? "" : "s"} detected.`, tone: "warning" });
  }

  if (kpis.avgUnifiedScore !== null) {
    const meetsGate = kpis.avgUnifiedScore >= DEPLOY_GATE;
    findings.push({
      text: meetsGate
        ? `Fleet quality (${Math.round(kpis.avgUnifiedScore * 100)}%) meets the deployment gate.`
        : `Fleet quality (${Math.round(kpis.avgUnifiedScore * 100)}%) is below the ${Math.round(DEPLOY_GATE * 100)}% deployment gate.`,
      tone: meetsGate ? "positive" : "warning",
    });
  }

  if (kpis.avgLatencyMs !== null) {
    const withinSla = kpis.avgLatencyMs <= LATENCY_SLA_MS;
    findings.push({
      text: withinSla
        ? `Average latency (${(kpis.avgLatencyMs / 1000).toFixed(1)}s) is within SLA.`
        : `Average latency (${(kpis.avgLatencyMs / 1000).toFixed(1)}s) exceeds the ${(LATENCY_SLA_MS / 1000).toFixed(0)}s SLA.`,
      tone: withinSla ? "positive" : "warning",
    });
  }

  const recommendations: string[] = [];
  if (critical > 0) recommendations.push("Review the Diagnoser Workspace for the affected pipelines.");
  if (kpis.avgUnifiedScore !== null && kpis.avgUnifiedScore < DEPLOY_GATE) {
    recommendations.push("Investigate pipelines below the deployment gate before promoting new versions.");
  }
  if (recommendations.length === 0) recommendations.push("Continue monitoring — no action required.");

  return {
    status: critical > 0 ? "critical" : warning > 0 ? "warning" : "healthy",
    summary:
      alerts.length === 0
        ? `${kpis.monitoredCount} pipeline${kpis.monitoredCount === 1 ? "" : "s"} monitored. No quality regressions detected.`
        : `${kpis.monitoredCount} pipeline${kpis.monitoredCount === 1 ? "" : "s"} monitored. ${alerts.length} active alert${alerts.length === 1 ? "" : "s"} requiring attention.`,
    findings,
    recommendations,
    nextAction:
      critical > 0 || warning > 0
        ? { label: "Open Diagnoser Workspace", description: "Investigate the affected pipelines.", href: "/diagnose" }
        : undefined,
  };
}
