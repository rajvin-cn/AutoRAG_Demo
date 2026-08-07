"use client";

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { Bot, Circle, Settings, Clock } from "lucide-react";

import { HITLApprovalQueue } from "@/components/dashboard/HITLApprovalQueue";
import { NeedsAttention } from "@/components/dashboard/NeedsAttention";
import { nextStep } from "@/components/dashboard/WelcomeHero";
import type { JourneyProgress } from "@/components/dashboard/JourneySteps";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { AIInsightsCard } from "@/components/shared/AIInsightsCard";
import { PipelineJourneyStepper } from "@/components/shared/PipelineJourneyStepper";
import { StatusPill } from "@/components/ui/status-pill";
import type { AIInsight } from "@/lib/ai-insights";
import { RuleBasedInsightsProvider } from "@/lib/ai-insights";
import { usePipelines } from "@/hooks/use-pipelines";
import { useDeepHealth } from "@/hooks/use-deep-health";
import { relativeTime } from "@/lib/format";
import { computeDashboardKpis, deriveDashboardSummary } from "@/lib/kpi";
import { deriveAlerts, type PipelineTelemetry } from "@/lib/observer";
import { DEPLOY_GATE } from "@/lib/score";
import { apiClient } from "@/services/api-client";
import type { ExperimentApiRecord } from "@/types";

// autorag-server/app/main.py:86-99 seeds this fixed-UUID pipeline on every
// local-mode backend startup so ConfiguratorWizard.listProjects() always has
// a usable ID. It isn't something the current user created, so it must not
// count toward "has this user built their first pipeline" -- otherwise every
// fresh local login sees hasPipeline: true and the journey CTA skips straight
// to Upload Documents, bypassing the 6-step Configurator entirely.
const SEEDED_DEMO_PIPELINE_ID = "01960000-0000-7000-8000-000000000001";

/**
 * Home / Welcome dashboard -- executive overview redesign (31-Jul-2026, per
 * direct product review). Two layers: a WorkspaceHero (identity + primary
 * action + a real, clickable Platform Snapshot -- first workspace to adopt
 * the new shared hero, per direct product review: "the current hero leaves
 * 50-65% empty... redesign all page heroes into one reusable component"),
 * then "Needs attention" as the one place real detail stays on the
 * Dashboard, because it's an action queue, not a duplicated workspace view.
 * Every other section this page used to render (pipeline table, Unified
 * Score trend, per-metric observability cards, per-workspace link cards)
 * already lives on its real workspace route and is now reachable from the
 * hero's own snapshot metrics instead of being duplicated here.
 */
export function DashboardView() {
  const { pipelines, isLoading, refetch } = usePipelines();
  const { deepHealth, isLoading: deepHealthLoading } = useDeepHealth();
  // Excludes the auto-seeded "Local Demo Pipeline" (see SEEDED_DEMO_PIPELINE_ID
  // above) from every dashboard computation -- it isn't a pipeline the current
  // user created, so it must never count toward their journey progress or KPIs.
  const realPipelines = useMemo(
    () => pipelines.filter((p) => p.id !== SEEDED_DEMO_PIPELINE_ID),
    [pipelines],
  );
  const [documentCount, setDocumentCount] = useState<number | null>(null);

  // Lightweight one-shot documents count for the Knowledge snapshot metric +
  // journey step 2.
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

  // Real GET /experiments the Experiments page already uses -- no fleet-wide
  // endpoint invented for the Dashboard specifically. Only feeds the
  // Evaluations snapshot metric here now (detailed AI-quality metrics live on
  // /observe and /evaluation, where the full data already lives).
  const [experiments, setExperiments] = useState<ExperimentApiRecord[]>([]);
  const [experimentsLoading, setExperimentsLoading] = useState(true);
  useEffect(() => {
    let mounted = true;
    apiClient
      .listExperiments({ limit: 40 })
      .then((res) => {
        if (mounted) setExperiments(res.experiments);
      })
      .catch(() => {
        if (mounted) setExperiments([]);
      })
      .finally(() => {
        if (mounted) setExperimentsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const kpis = useMemo(() => computeDashboardKpis(realPipelines), [realPipelines]);

  // Most recent evaluation timestamp across all pipelines -- real data for
  // the hero's "Last eval" chip, never fabricated.
  const lastEvalAt = useMemo(() => {
    const timestamps = realPipelines
      .map((p) => p.latest_run?.finished_at)
      .filter((t): t is string => Boolean(t));
    return timestamps.length > 0 ? timestamps.sort().at(-1)! : null;
  }, [realPipelines]);

  const progress: JourneyProgress = useMemo(
    () => ({
      hasPipeline: realPipelines.length > 0,
      hasDocuments: (documentCount ?? 0) > 0,
      // Requires a real, non-null score -- not just a run record's existence.
      // A `latest_run` can be non-null while still `running`, or `failed`/
      // `blocked` before ever reaching the Evaluator (both leave
      // `unified_score: null`, types/index.ts:97-101).
      hasEvaluation: realPipelines.some((p) => p.latest_run !== null && p.latest_run.unified_score !== null),
      hasBlockedEvaluation: realPipelines.some(
        (p) =>
          p.latest_run !== null &&
          p.latest_run.unified_score === null &&
          (p.latest_run.status === "failed" || p.latest_run.status === "blocked"),
      ),
      hasDeployment: realPipelines.some(
        (p) =>
          p.status === "ready" &&
          p.latest_run !== null &&
          p.latest_run.unified_score !== null &&
          p.latest_run.unified_score >= DEPLOY_GATE,
      ),
    }),
    [realPipelines, documentCount],
  );

  // Same real score fan-out NeedsAttention.tsx uses -- react-query dedupes
  // this identical queryKey, so this doesn't double-fetch. Needed here only
  // to get a real alert count for the "what should I do next" summary below.
  const monitoredForAlerts = useMemo(() => realPipelines.slice(0, 40), [realPipelines]);
  const alertRunIds = useMemo(
    () => monitoredForAlerts.map((p) => p.latest_run?.id).filter((id): id is string => Boolean(id)),
    [monitoredForAlerts],
  );
  const { data: alertScores = [] } = useQuery({
    queryKey: ["dashboard-needs-attention-scores", alertRunIds],
    queryFn: () => Promise.all(alertRunIds.map((id) => apiClient.getScore(id))),
    enabled: alertRunIds.length > 0,
  });
  const alertTelemetry = useMemo<PipelineTelemetry[]>(() => {
    const byRun = new Map(alertScores.map((s) => [s.run_id, s]));
    return monitoredForAlerts.map((pipeline) => ({
      pipeline,
      score: pipeline.latest_run ? byRun.get(pipeline.latest_run.id) ?? null : null,
    }));
  }, [monitoredForAlerts, alertScores]);
  const alertCount = useMemo(() => deriveAlerts(alertTelemetry).length, [alertTelemetry]);

  const journeyCta = nextStep(progress);
  const observabilityHealthy = deepHealthLoading ? null : deepHealth ? Object.values(deepHealth.checks).every((v) => v === "ok") : false;
  const envLabel = process.env.NODE_ENV === "production" ? "Production" : "Development";

  const dashboardInsight: AIInsight | null = useMemo(
    () =>
      isLoading
        ? null
        : {
            status: alertCount > 0 ? "warning" : progress.hasDeployment ? "healthy" : "info",
            summary: deriveDashboardSummary(progress, documentCount, alertCount),
            findings: [],
            recommendations: [],
            nextAction: { label: journeyCta.label, href: journeyCta.href },
          },
    [isLoading, alertCount, progress, documentCount, journeyCta],
  );
  const dashboardInsightsProvider = useMemo(
    () => new RuleBasedInsightsProvider(dashboardInsight),
    [dashboardInsight],
  );

  // Right-panel "Platform Snapshot" -- matches the Dashboard example in the
  // hero redesign spec (Active Pipelines, Documents, Evaluations,
  // Deployments, Pending Approvals, System Health). Each metric doubles as
  // the entry point into its own workspace, so this replaces the separate
  // per-workspace link-card grid this page used to render below the hero.
  const snapshotMetrics: WorkspaceHeroMetric[] = [
    { label: "Active Pipelines", value: isLoading ? "—" : kpis.activeCount, href: "/pipelines" },
    { label: "Documents", value: documentCount === null ? "—" : documentCount, href: "/knowledge" },
    { label: "Evaluations", value: experimentsLoading ? "—" : experiments.length, href: "/evaluation" },
    { label: "Deployments", value: progress.hasDeployment ? "Live" : "None yet", href: "/deploy" },
    { label: "Pending Approvals", value: isLoading ? "—" : kpis.pendingHitl, href: "/deploy" },
    {
      label: "System Health",
      value: deepHealthLoading ? "—" : observabilityHealthy ? "Healthy" : "Degraded",
      href: "/observe",
    },
  ];

  return (
    // Design 2 is now the app-wide standard (14-Jul-2026) -- the shared
    // AppShell .page-bg already carries the darker canvas, no per-page
    // override needed anymore.
    <div className="flex flex-col gap-8">
      <WorkspaceHero
        badge="Self-Improving RAG Systems"
        category="Core"
        title="AI Operations Center"
        description="Your command center for building, evaluating, and deploying self-improving RAG pipelines — track pipeline health, pending approvals, and production readiness at a glance."
        primaryCta={journeyCta}
        secondaryCta={{ href: "/help", label: "How it Works" }}
        chips={
          <>
            <Chip icon={Circle} iconClass="fill-emerald-400 text-emerald-400" label={envLabel} />
            <Chip icon={Settings} iconClass="text-stone-400" label="v4.0" />
            <Chip icon={Bot} iconClass="text-stone-400" label="9 Agents" />
            <Chip icon={Clock} iconClass="text-stone-400" label={lastEvalAt ? `Last eval ${relativeTime(lastEvalAt)}` : "No evaluations yet"} />
          </>
        }
        snapshotTitle="Platform Snapshot"
        metrics={snapshotMetrics}
      />

      {/* Platform Health strip (Redesign Phase 4, 07-Aug-2026) -- one real
          status word plus the real operational counts already computed
          above, so "is the platform healthy / what needs attention" is
          answerable without reading the AI Summary sentence below it. */}
      <div className="flex flex-wrap items-center gap-4 rounded-2xl border border-border bg-card px-5 py-3">
        <StatusPill
          status={observabilityHealthy === null ? "idle" : observabilityHealthy && alertCount === 0 ? "success" : alertCount > 0 ? "warning" : "error"}
          label={observabilityHealthy === null ? "Checking…" : observabilityHealthy && alertCount === 0 ? "Platform Healthy" : `${alertCount} Pipeline${alertCount === 1 ? "" : "s"} Need Attention`}
        />
        <span className="text-xs text-text-3">
          <span className="font-mono font-bold text-foreground">{isLoading ? "—" : kpis.activeCount}</span> ready ·{" "}
          <span className="font-mono font-bold text-foreground">{isLoading ? "—" : kpis.pendingHitl}</span> pending approval ·{" "}
          <span className="font-mono font-bold text-foreground">{isLoading ? "—" : kpis.evaluationsToday}</span> evaluations today
        </span>
      </div>

      {/* AI Platform Summary -- answers "what should I do next?" in one
          sentence (02-Aug-2026 review), synthesized from the same real
          journey/alert data the rest of the page already computes. */}
      {dashboardInsight && (
        <AIInsightsCard provider={dashboardInsightsProvider} sources={["Pipelines", "Observer"]} />
      )}

      {/* Pipeline Lifecycle -- real completion state from the same `progress`
          flags the journey CTA above already derives (never a fabricated
          "in progress" step this page can't observe). */}
      <PipelineJourneyStepper
        steps={[
          { label: "Create", done: progress.hasPipeline, current: !progress.hasPipeline },
          { label: "Upload", done: progress.hasDocuments, current: progress.hasPipeline && !progress.hasDocuments },
          { label: "Evaluate", done: progress.hasEvaluation, current: progress.hasDocuments && !progress.hasEvaluation },
          { label: "Deploy", done: progress.hasDeployment, current: progress.hasEvaluation && !progress.hasDeployment },
          { label: "Monitor", done: false, current: progress.hasDeployment },
        ]}
      />

      {/* Needs attention — the one place real detail stays on the Dashboard,
          because it's an action queue ("is attention required?"), not a
          duplicated workspace view. */}
      <section>
        <div className="mb-3 flex items-baseline justify-between">
          <h2 className="text-lg font-extrabold tracking-tight text-stone-900">Needs attention</h2>
        </div>
        <div className="flex flex-col gap-3">
          <HITLApprovalQueue pipelines={realPipelines} onActionComplete={refetch} />
          <NeedsAttention pipelines={realPipelines} isLoading={isLoading} />
        </div>
      </section>
    </div>
  );
}

function Chip({ icon: Icon, iconClass, label }: { icon: typeof Circle; iconClass: string; label: string }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded-lg border border-stone-800 bg-stone-950/90 px-3 py-1 font-mono text-[11px] font-semibold text-stone-300">
      <Icon className={`h-3 w-3 shrink-0 ${iconClass}`} aria-hidden="true" />
      {label}
    </span>
  );
}
