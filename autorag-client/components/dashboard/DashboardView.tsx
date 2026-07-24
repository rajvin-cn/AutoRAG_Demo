"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Activity, ArrowRight, BookOpen, FlaskConical, HeartPulse, type LucideIcon } from "lucide-react";

import { EvalHistoryChart, type EvalHistoryEntry } from "@/components/evaluation/EvalHistoryChart";
import { HITLApprovalQueue } from "@/components/dashboard/HITLApprovalQueue";
import { JourneySteps, type JourneyProgress } from "@/components/dashboard/JourneySteps";
import { KpiRow } from "@/components/dashboard/KpiRow";
import { NeedsAttention } from "@/components/dashboard/NeedsAttention";
import { PipelineTable } from "@/components/dashboard/PipelineTable";
import { WelcomeHero } from "@/components/dashboard/WelcomeHero";
import { usePipelines } from "@/hooks/use-pipelines";
import { computeDashboardKpis } from "@/lib/kpi";
import { DEPLOY_GATE } from "@/lib/score";
import { apiClient } from "@/services/api-client";

/**
 * Home / Welcome dashboard (Redesign Phase 2).
 * One hero, one guided journey, live vitals, then the working panels.
 * Deep-dive views (agents, observability, history) live on their own routes.
 */
export function DashboardView() {
  const { pipelines, isLoading, error, refetch } = usePipelines();
  const [documentCount, setDocumentCount] = useState<number | null>(null);
  const [pipelineFilter, setPipelineFilter] = useState<"5" | "10" | "all">("5");

  // Lightweight one-shot documents count for journey step 2.
  useEffect(() => {
    let mounted = true;
    apiClient
      .listDocuments({ page: 1, page_size: 1 })
      .then((res) => {
        if (mounted) setDocumentCount(res.total ?? res.documents?.length ?? 0);
      })
      .catch(() => {
        if (mounted) setDocumentCount(0);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const kpis = useMemo(() => computeDashboardKpis(pipelines), [pipelines]);

  // Dashboard defaults to the 5 most recently touched pipelines so a fleet of
  // 20+ pipelines doesn't push the rest of the page off-screen -- the filter
  // dropdown lets the user expand to 10 or all without leaving the page.
  // Real `updated_at` sort, no fabrication, just a display-count cap.
  const sortedPipelines = useMemo(
    () => [...pipelines].sort((a, b) => b.updated_at.localeCompare(a.updated_at)),
    [pipelines],
  );
  const recentPipelines = useMemo(
    () => (pipelineFilter === "all" ? sortedPipelines : sortedPipelines.slice(0, Number(pipelineFilter))),
    [sortedPipelines, pipelineFilter],
  );

  // Unified Score trend for the most-recently-active pipeline. No fleet-wide
  // history endpoint exists (apiClient.getEvaluationHistory is per-pipeline),
  // so this mirrors EvaluationDashboard.tsx's exact real-data fetch/transform
  // rather than aggregating or fabricating a fleet-wide series.
  const [scoreHistory, setScoreHistory] = useState<EvalHistoryEntry[]>([]);
  const trendPipelineId = sortedPipelines[0]?.id ?? null;
  useEffect(() => {
    if (!trendPipelineId) {
      setScoreHistory([]);
      return;
    }
    let mounted = true;
    apiClient
      .getEvaluationHistory(trendPipelineId)
      .then((res) => {
        if (!mounted) return;
        const items = [...res.items].reverse();
        setScoreHistory(
          items
            .filter((i) => i.unified_score !== null && i.faithfulness !== null)
            .map((i, idx) => ({
              label: `Run ${idx + 1}`,
              unified_score: i.unified_score as number,
              faithfulness: i.faithfulness as number,
            })),
        );
      })
      .catch(() => setScoreHistory([]));
    return () => {
      mounted = false;
    };
  }, [trendPipelineId]);

  // Most recent evaluation timestamp across all pipelines -- real data for
  // the hero's "Last Evaluation" chip, never fabricated.
  const lastEvalAt = useMemo(() => {
    const timestamps = pipelines
      .map((p) => p.latest_run?.finished_at)
      .filter((t): t is string => Boolean(t));
    return timestamps.length > 0 ? timestamps.sort().at(-1)! : null;
  }, [pipelines]);

  const progress: JourneyProgress = useMemo(
    () => ({
      hasPipeline: pipelines.length > 0,
      hasDocuments: (documentCount ?? 0) > 0,
      // Requires a real, non-null score -- not just a run record's existence.
      // A `latest_run` can be non-null while still `running`, or `failed`/
      // `blocked` before ever reaching the Evaluator (both leave
      // `unified_score: null`, types/index.ts:97-101). Matching the KPI
      // row's own truth condition here (lib/kpi.ts) prevents this step from
      // showing "complete" while Avg Unified Score reads "--" (13-Jul-2026 fix).
      hasEvaluation: pipelines.some((p) => p.latest_run !== null && p.latest_run.unified_score !== null),
      hasBlockedEvaluation: pipelines.some(
        (p) =>
          p.latest_run !== null &&
          p.latest_run.unified_score === null &&
          (p.latest_run.status === "failed" || p.latest_run.status === "blocked"),
      ),
      hasDeployment: pipelines.some(
        (p) =>
          p.status === "ready" &&
          p.latest_run !== null &&
          p.latest_run.unified_score !== null &&
          p.latest_run.unified_score >= DEPLOY_GATE,
      ),
    }),
    [pipelines, documentCount],
  );

  return (
    // Design 2 is now the app-wide standard (14-Jul-2026) -- the shared
    // AppShell .page-bg already carries the darker canvas, no per-page
    // override needed anymore.
    <div className="flex flex-col gap-8">
      <WelcomeHero
        progress={progress}
        lastEvalAt={lastEvalAt}
        pipelineCount={isLoading ? null : pipelines.length}
        documentCount={documentCount}
      />

      {/* Guided journey */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="flex items-center gap-2 font-head text-lg font-bold text-foreground">
            <span className="d2-section-rule" aria-hidden="true" />
            Your journey
          </h2>
          <span className="text-xs font-medium text-text-3">4 steps from document to deployed pipeline</span>
        </div>
        <JourneySteps progress={progress} />
      </section>

      {/* Live vitals + trend */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="flex items-center gap-2 font-head text-lg font-bold text-foreground">
            <span className="d2-section-rule" aria-hidden="true" />
            Platform vitals
          </h2>
          <Link href="/observe" className="text-xs font-bold text-accent hover:text-light_bronze-300">
            Full observability →
          </Link>
        </div>
        <KpiRow kpis={kpis} isLoading={isLoading} />
        <div className="d2-card mt-4 px-6 py-5">
          <div className="mb-3 flex items-baseline justify-between">
            <div>
              <h3 className="text-sm font-semibold text-foreground">Unified Score Trend</h3>
              <p className="text-xs text-text-3">
                {sortedPipelines[0]
                  ? `Most recently active pipeline: ${sortedPipelines[0].name || sortedPipelines[0].id.slice(0, 8)}`
                  : "No pipelines yet"}
              </p>
            </div>
            {sortedPipelines[0] && (
              <Link href="/evaluation" className="text-xs font-bold text-accent hover:text-light_bronze-300">
                Full evaluation history →
              </Link>
            )}
          </div>
          <EvalHistoryChart history={scoreHistory} />
        </div>
      </section>

      {/* Needs attention — approvals waiting + real threshold-breach alerts */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="flex items-center gap-2 font-head text-lg font-bold text-foreground">
            <span className="d2-section-rule" aria-hidden="true" />
            Needs attention
          </h2>
        </div>
        <div className="flex flex-col gap-3">
          <HITLApprovalQueue pipelines={pipelines} onActionComplete={refetch} />
          <NeedsAttention pipelines={pipelines} isLoading={isLoading} />
        </div>
      </section>

      {/* Pipelines -- inline d2-card wrapper instead of the shared SectionCard
          component (also used by /evaluate) to keep this Design 2 experiment
          strictly isolated to /dashboard. */}
      <section className="d2-card px-6 py-5">
        <div className="mb-4 flex flex-wrap items-start justify-between gap-3">
          <div>
            <h2 className="flex items-center gap-2 font-head text-lg font-bold text-foreground">
              <span className="d2-section-rule" aria-hidden="true" />
              {pipelineFilter === "all" ? "All Pipelines" : "Recent Pipelines"}
            </h2>
            <p className="mt-0.5 text-xs font-medium text-text-2">
              {pipelineFilter === "all"
                ? "Every pipeline with its latest evaluation score"
                : `Showing ${recentPipelines.length} of ${pipelines.length}, most recently updated first`}
            </p>
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="pipeline-filter" className="sr-only">
              Number of pipelines to show
            </label>
            <select
              id="pipeline-filter"
              value={pipelineFilter}
              onChange={(e) => setPipelineFilter(e.target.value as "5" | "10" | "all")}
              className="rounded-md border border-border bg-white/5 px-2.5 py-1.5 text-xs font-semibold text-foreground outline-none focus:border-accent"
            >
              <option value="5">Recent 5</option>
              <option value="10">Recent 10</option>
              <option value="all">All ({pipelines.length})</option>
            </select>
            <Link href="/pipelines" className="text-xs font-bold text-accent hover:text-light_bronze-300">
              Full history →
            </Link>
          </div>
        </div>
        <PipelineTable pipelines={recentPipelines} isLoading={isLoading} error={error} onRetry={refetch} />
      </section>

      {/* Deep-dive shortcuts */}
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {(
          [
            { label: "Observer",       href: "/observe",     desc: "Latency, cost, and SLO trend monitoring", icon: Activity, color: "#06B6D4" },
            { label: "Knowledge Base", href: "/knowledge",   desc: "Search and browse your indexed corpus",   icon: BookOpen, color: "#5B5CE2" },
            { label: "Experiments",    href: "/experiments", desc: "Compare evaluation runs side by side",    icon: FlaskConical, color: "#8B5CF6" },
            { label: "System Health",  href: "/health",      desc: "Live service and dependency status",      icon: HeartPulse, color: "#10B981" },
          ] satisfies Array<{ label: string; href: string; desc: string; icon: LucideIcon; color: string }>
        ).map((s) => (
          <Link
            key={s.href}
            href={s.href}
            className="group d2-card flex flex-col gap-3 px-4 py-4"
          >
            <span
              className="flex h-9 w-9 items-center justify-center rounded-lg"
              style={{ backgroundColor: `${s.color}33` }}
            >
              <s.icon className="h-4 w-4" style={{ color: s.color }} aria-hidden="true" />
            </span>
            <div>
              <div className="text-[13px] font-bold text-foreground">{s.label}</div>
              <div className="mt-0.5 text-[11px] font-medium leading-relaxed text-text-2">{s.desc}</div>
            </div>
            <span className="mt-auto inline-flex items-center gap-1 text-[11px] font-bold text-accent">
              Open
              <ArrowRight className="h-3 w-3 transition-transform motion-safe:duration-150 group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </Link>
        ))}
      </div>
    </div>
  );
}
