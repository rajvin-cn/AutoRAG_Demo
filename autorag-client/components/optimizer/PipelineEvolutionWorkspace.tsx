"use client";

import { useEffect, useMemo, useState } from "react";
import { GitBranch } from "lucide-react";

import { usePipelines } from "@/hooks/use-pipelines";
import { usePipelineVersions } from "@/hooks/use-pipeline-versions";
import { useDeployment } from "@/hooks/use-deployment";
import { pipelineDisplayName } from "@/lib/format";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { WorkflowPageShell } from "@/components/layout/WorkflowPageShell";
import { EmptyState } from "@/components/ui/empty-state";
import { OptimizationTimeline } from "@/components/optimizer/OptimizationTimeline";
import { VersionHistoryTable } from "@/components/optimizer/VersionHistoryTable";
import { VersionTrendCharts } from "@/components/optimizer/VersionTrendCharts";
import { DeploymentHistory } from "@/components/deployment/DeploymentHistory";
import { VersionComparison } from "@/components/pipeline-history/VersionComparison";
import { AIInsightsCard } from "@/components/shared/AIInsightsCard";
import { PipelineJourneyStepper } from "@/components/shared/PipelineJourneyStepper";
import { RuleBasedInsightsProvider } from "@/lib/ai-insights";
import type { AIInsight } from "@/lib/ai-insights";
import { formatScorePercent } from "@/lib/score";
import type { PipelineVersionSummary } from "@/types";

/** "AI Evolution Summary" (EPIC-09, 02-Aug-2026 review) -- derived purely
 * from the same real version-history data this page already renders, never
 * a fabricated prediction. */
function deriveEvolutionInsights(versions: PipelineVersionSummary[], currentVersion: number): AIInsight | null {
  if (versions.length <= 1) return null;
  const sorted = [...versions].sort((a, b) => b.version_number - a.version_number);
  const [latest, previous] = sorted;
  const attempts = versions.filter((v) => v.score_delta !== null);
  const successes = attempts.filter((v) => (v.score_delta ?? 0) > 0).length;

  if (!previous || latest.unified_score === null || previous.unified_score === null) {
    return {
      status: "info",
      summary: `This pipeline has evolved from v${previous?.version_number ?? "1"} to v${currentVersion}. No completed evaluation exists yet for the latest version, so improvement effectiveness cannot be measured.`,
      findings: [],
      recommendations: [`Evaluate v${currentVersion} to measure whether it improved on the previous version.`],
    };
  }

  const delta = latest.unified_score - previous.unified_score;
  const improved = delta > 0.001;
  return {
    status: improved ? "healthy" : delta < -0.001 ? "warning" : "info",
    summary: improved
      ? `v${latest.version_number} improved on v${previous.version_number} by ${formatScorePercent(Math.abs(delta))}. ${successes}/${attempts.length} applied optimizations have improved score so far.`
      : delta < -0.001
        ? `v${latest.version_number} regressed vs v${previous.version_number} by ${formatScorePercent(Math.abs(delta))}. Consider rolling back or re-running the Improver.`
        : `v${latest.version_number} scores within 0.1% of v${previous.version_number} -- no meaningful quality difference.`,
    findings: [],
    recommendations: improved ? [] : [`Review v${latest.version_number}'s configuration changes below, or roll back to v${previous.version_number}.`],
  };
}

/**
 * Pipeline Evolution (20-Jul-2026, Apply Improvement feature) -- the
 * dedicated version-history + rollback screen. Same pipeline-selector
 * pattern as ImproverWorkspace.tsx. Every number on this page comes from
 * GET /pipelines/{id}/versions (real evaluation_runs/experiment_runs data,
 * migration 0015) -- a version with no completed evaluation yet shows "—",
 * never a guess.
 */
export function PipelineEvolutionWorkspace() {
  const { pipelines, isLoading: pipelinesLoading } = usePipelines();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  useEffect(() => {
    if (!selectedId && pipelines.length > 0) setSelectedId(pipelines[0].id);
  }, [pipelines, selectedId]);

  const pipeline = pipelines.find((p) => p.id === selectedId) ?? null;
  const { versions, isLoading, error, refetch } = usePipelineVersions(selectedId);
  const { history: deployments, isLoading: deploymentsLoading, error: deploymentsError, refetch: refetchDeployments } =
    useDeployment(selectedId);

  // Right-panel "Evolution Summary" -- same real "Optimization Success" stat
  // that used to render as its own standalone card in the body (direct
  // product review's hero redesign: "never duplicate content already shown
  // below"). v1 (never touched by apply-improvement) has no score_delta and
  // is excluded from the denominator, same as before.
  const attempts = versions.filter((v) => v.score_delta !== null);
  const successes = attempts.filter((v) => (v.score_delta ?? 0) > 0).length;
  const insightsProvider = useMemo(
    () => new RuleBasedInsightsProvider(pipeline ? deriveEvolutionInsights(versions, pipeline.current_version) : null),
    [versions, pipeline],
  );
  const sortedVersions = [...versions].sort((a, b) => b.version_number - a.version_number);
  const [latestVersion, previousVersion] = sortedVersions;
  const heroMetrics: WorkspaceHeroMetric[] = [
    {
      label: "Total Versions",
      value: pipeline ? versions.length : "Not selected",
      tooltip: "Each version represents a deployed pipeline configuration created from an approved optimization.",
    },
    { label: "Current Version", value: pipeline?.current_version ?? "Not selected" },
    {
      label: "Optimization Success",
      value:
        attempts.length > 0
          ? `${successes}/${attempts.length} (${Math.round((successes / attempts.length) * 100)}%)`
          : "Not available (no completed optimizations yet)",
      tooltip: "Percentage of applied improvements that resulted in a better evaluation score after validation.",
    },
    { label: "Deployments", value: pipeline ? deployments.length : "Not selected" },
  ];

  return (
    <div className="space-y-6">
      <WorkspaceHero
        category="Optimization"
        title="Evolution History"
        description="Compare optimization results across versions and roll back if a newer one underperforms."
        snapshotTitle="Evolution Summary"
        snapshotScope={pipeline ? "Selected pipeline" : undefined}
        metrics={heroMetrics}
      />

      <WorkflowPageShell
        purpose="See how each approved Improver recommendation changed this pipeline's real-world performance."
        benefits={[
          { label: "Compare versions" },
          { label: "Track score trends" },
          { label: "Roll back safely" },
        ]}
      >

      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <label htmlFor="evolution-pipeline-select" className="text-label">
          Pipeline
        </label>
        <select
          id="evolution-pipeline-select"
          value={selectedId ?? ""}
          onChange={(e) => setSelectedId(e.target.value || null)}
          disabled={pipelinesLoading || pipelines.length === 0}
          className="w-full max-w-sm rounded-md border border-border bg-accent/5 px-3 py-2 text-sm text-foreground focus:border-accent focus:outline-none disabled:opacity-50"
        >
          {pipelines.length === 0 && <option value="">No pipelines available</option>}
          {pipelines.map((p) => (
            <option key={p.id} value={p.id}>
              {pipelineDisplayName(p)}
            </option>
          ))}
        </select>
      </div>

      {pipeline && versions.length > 1 && (
        <>
          <AIInsightsCard provider={insightsProvider} sources={["Evolution History"]} />
          <PipelineJourneyStepper
            steps={[
              { label: "Evaluation", done: true },
              { label: "Diagnoser", done: true },
              { label: "Improver", done: true },
              { label: `Version Created (v${pipeline.current_version})`, done: true, current: true },
              { label: "Evaluation", done: false },
              { label: "Compare", done: false },
              { label: "Deploy", done: false },
            ]}
          />
        </>
      )}

      {!pipeline ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState icon={GitBranch} title="No Pipeline Selected" description="Select a pipeline above to view its version history." />
        </div>
      ) : isLoading ? (
        <div
          aria-label="Loading version history"
          className="h-40 animate-pulse rounded-xl border border-border bg-card"
        />
      ) : error ? (
        <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/5 p-6 text-sm text-red-600">
          Unable to load version history: {error.message}
          <button
            type="button"
            onClick={refetch}
            className="ml-3 rounded-md bg-accent/5 px-3 py-1 text-xs font-medium text-foreground hover:bg-gray-200"
          >
            Retry
          </button>
        </div>
      ) : versions.length <= 1 ? (
        <div className="rounded-xl border border-border bg-card">
          <EmptyState
            icon={GitBranch}
            title="No Optimization History Yet"
            description={`No version history is available for ${pipelineDisplayName(pipeline)} yet.`}
            whatYoullGet={["Compare configuration changes", "Track score trends", "Roll back safely"]}
            cta={{ label: "Open Improver Workspace", href: "/improve" }}
          />
        </div>
      ) : (
        <>
          <Section title="Timeline">
            <OptimizationTimeline versions={versions} currentVersion={pipeline.current_version} />
          </Section>
          {latestVersion && previousVersion && (
            <Section
              title="Configuration Changes"
              description={`What changed between v${previousVersion.version_number} and v${latestVersion.version_number} (the two most recent versions).`}
            >
              <VersionComparison versionA={previousVersion} versionB={latestVersion} />
            </Section>
          )}
          <Section title="Performance Trend">
            <VersionTrendCharts versions={versions} />
          </Section>
          <Section
            title="Version Details"
            description="Each row is a deployed pipeline version. Roll back to restore a previously deployed version if a newer one performs worse."
          >
            <VersionHistoryTable
              pipelineId={pipeline.id}
              versions={versions}
              currentVersion={pipeline.current_version}
              onRolledBack={refetch}
            />
          </Section>
        </>
      )}

      {/* Deployment History -- real GET /deploy/history data, already used on
          the Deployment Center page; independent of version count above (a
          pipeline can have deployments regardless of how many versions it
          has applied). 25-Jul-2026 capability-first polish pass. */}
      {pipeline && (
        <Section title="Deployment History">
          <DeploymentHistory
            deployments={deployments}
            isLoading={deploymentsLoading}
            error={deploymentsError}
            onRetry={refetchDeployments}
          />
        </Section>
      )}
      </WorkflowPageShell>
    </div>
  );
}

function Section({
  title,
  description,
  children,
}: {
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section>
      <h2 className={description ? "text-xs font-semibold uppercase tracking-wide text-text-3" : "mb-3 text-xs font-semibold uppercase tracking-wide text-text-3"}>
        {title}
      </h2>
      {description && <p className="mb-3 text-body normal-case tracking-normal text-text-3">{description}</p>}
      {children}
    </section>
  );
}
