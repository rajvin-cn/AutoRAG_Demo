"use client";

import { useMemo } from "react";
import { Activity, CheckCircle2, Gauge, ListChecks } from "lucide-react";

import { HITLApprovalQueue } from "@/components/dashboard/HITLApprovalQueue";
import { KPICard } from "@/components/dashboard/KPICard";
import { PipelineTable } from "@/components/dashboard/PipelineTable";
import { usePipelines } from "@/hooks/use-pipelines";
import { computeDashboardKpis } from "@/lib/kpi";
import { formatScore, scoreColorClasses } from "@/lib/score";
import { RealtimeCharts } from "./RealtimeCharts";

/** Client-side dashboard: KPI row + pipeline table + HITL queue, all live-polled. */
export function DashboardView() {
  const { pipelines, isLoading, error, refetch } = usePipelines();

  const kpis = useMemo(() => computeDashboardKpis(pipelines), [pipelines]);

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-50">Pipelines</h1>
        <p className="mt-1 text-sm text-slate-400">
          Live health, Unified Scores, and pending approvals across your RAG pipelines.
        </p>
      </header>

      {/* KPI Row */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KPICard title="Pipelines Active" value={kpis.activeCount} icon={Activity} />
        <KPICard
          title="Avg Unified Score"
          value={formatScore(kpis.avgScore)}
          icon={Gauge}
          valueClassName={
            kpis.avgScore === null ? "text-slate-50" : scoreColorClasses(kpis.avgScore).split(" ")[0]
          }
        />
        <KPICard title="Evaluations Today" value={kpis.evaluationsToday} icon={CheckCircle2} />
        <KPICard title="Pending HITL Approvals" value={kpis.pendingHitl} icon={ListChecks} />
      </div>

      {/* Realtime Charts */}
      <RealtimeCharts pipelines={pipelines} />

      {/* HITL queue */}
      <HITLApprovalQueue pipelines={pipelines} onActionComplete={refetch} />

      {/* Pipeline table */}
      <PipelineTable pipelines={pipelines} isLoading={isLoading} error={error} onRetry={refetch} />
    </div>
  );
}