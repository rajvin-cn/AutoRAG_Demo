"use client";

import { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Sparkles } from "lucide-react";

import { usePipelines } from "@/hooks/use-pipelines";
import { useImprovement } from "@/hooks/use-improvement";
import { pipelineDisplayName } from "@/lib/format";
import { formatScore, inferPrimaryFailureCode } from "@/lib/score";
import { deriveProposedConfig, toEstimateBaseConfig } from "@/lib/variant";
import { RuleBasedInsightsProvider } from "@/lib/ai-insights";
import { deriveImproverInsights } from "@/lib/improver-insights";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { AIInsightsCard } from "@/components/shared/AIInsightsCard";
import { EmptyState } from "@/components/ui/empty-state";
import { CurrentConfiguration } from "@/components/improver/CurrentConfiguration";
import { RecommendationList } from "@/components/improver/RecommendationList";
import { ComparisonTable } from "@/components/improver/ComparisonTable";
import { PredictedImprovements } from "@/components/improver/PredictedImprovements";
import { EvaluationQueue } from "@/components/improver/EvaluationQueue";
import { ImproverAgentOutput } from "@/components/improver/ImproverAgentOutput";
import { BatchRecommendationsPanel } from "@/components/improver/BatchRecommendationsPanel";
import { ImprovementJourney } from "@/components/improver/ImprovementJourney";

/**
 * Client-side Improver Workspace (F-15; Chapter 29): pipeline selector, current
 * config, deterministic recommendations + proposed variant, config diff, baseline
 * metrics, and the route into Evaluation.
 *
 * Sourced entirely from the real GET /api/v1/score/{run_id} (the only endpoint
 * exposing failure_taxonomy + baseline metrics) — POST /api/v1/improve is a
 * NotImplementedError stub, so the proposed variant is derived client-side in
 * lib/variant.ts, not fetched. Consequently the spec's Variant A/B/C generator
 * (§29.9), numeric predicted scores (§29.11), and Optimization History (§29.12)
 * are intentionally not built: no backend persists variants or predictions yet.
 */
export function ImproverWorkspace() {
  const { pipelines, isLoading: pipelinesLoading } = usePipelines();
  const searchParams = useSearchParams();
  const deepLinkId = searchParams.get("pipeline_id");

  const [selectedId, setSelectedId] = useState<string | null>(null);

  // Preselect the Diagnoser deep-link target, else the first pipeline.
  useEffect(() => {
    if (selectedId) return;
    if (deepLinkId && pipelines.some((p) => p.id === deepLinkId)) {
      setSelectedId(deepLinkId);
    } else if (pipelines.length > 0) {
      setSelectedId(pipelines[0].id);
    }
  }, [pipelines, selectedId, deepLinkId]);

  const pipeline = pipelines.find((p) => p.id === selectedId) ?? null;
  const runId = pipeline?.latest_run?.id ?? null;
  const { score, improvement, isLoading, error, refetch } = useImprovement(runId);

  // ADR-013 Step 4 (07-Aug-2026): baseline for the offline-estimate fallback
  // only (deriveProposedConfig() below) -- reads the pipeline's real
  // current_config when available (same source CurrentConfiguration now
  // displays directly), never fabricated defaults for a value that's
  // genuinely known.
  const current = useMemo(
    () => (pipeline ? toEstimateBaseConfig(improvement?.current_config ?? null) : null),
    [pipeline, improvement],
  );
  // Same fallback as DiagnoserWorkspace's effectiveCodes (02-Aug-2026 fix):
  // score.failure_taxonomy is empty on runs that hard-blocked before
  // workflow.py's routing fix (or where Diagnoser genuinely hasn't run yet),
  // which previously made this page say "No recommendations" / "No
  // configuration changes" right after Evaluation and Diagnoser both showed
  // a real hard block -- a live-testing report flagged the contradiction.
  // Fall back to the same metrics-based inference every other consumer uses.
  const effectiveCodes = useMemo(() => {
    if (!score) return [];
    if (score.failure_taxonomy.length > 0) return score.failure_taxonomy;
    const inferred = inferPrimaryFailureCode(score);
    return inferred ? [inferred] : [];
  }, [score]);
  const derived = useMemo(
    () => (current && score ? deriveProposedConfig(current, effectiveCodes) : null),
    [current, score, effectiveCodes],
  );
  const insightsProvider = useMemo(
    () => new RuleBasedInsightsProvider(deriveImproverInsights(score, derived)),
    [score, derived],
  );

  // Right-panel "Improvement Snapshot" -- single-pipeline drill-down tool
  // (see file header: no backend endpoint persists variants/predictions
  // yet), so metrics reflect the currently selected pipeline only.
  const heroMetrics: WorkspaceHeroMetric[] = [
    { label: "Pipeline", value: pipeline ? pipelineDisplayName(pipeline) : "Not selected" },
    {
      label: "Unified Score",
      value: score ? formatScore(score.unified_score) : "—",
      tooltip: "Overall quality score combining retrieval and answer-generation metrics.",
    },
    {
      label: "Recommended Changes",
      value: derived ? derived.changedKeys.length : "—",
      tooltip: "Number of configuration parameters the Improver proposes changing from the current configuration.",
    },
    {
      label: "Optimization Status",
      value: improvement ? "Ready" : score ? "Pending" : "Idle",
      tooltip: "Whether a backend-scored improvement recommendation has been generated for this pipeline yet.",
    },
  ];

  return (
    <div className="space-y-6">
      <WorkspaceHero
        category="Optimization"
        title="Improver Workspace"
        description="Generate safe pipeline improvements from Diagnoser findings. Every recommendation is evaluated before deployment and never changes production directly."
        snapshotTitle="Improvement Snapshot"
        snapshotScope={pipeline ? "Selected pipeline" : undefined}
        metrics={heroMetrics}
      />

      {/* Pipeline selector */}
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:gap-3">
        <label htmlFor="improve-pipeline-select" className="text-label">
          Pipeline
        </label>
        <select
          id="improve-pipeline-select"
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

      {!pipeline || !current ? (
        <EmptyCard>Select a pipeline to generate an improvement variant.</EmptyCard>
      ) : !runId ? (
        <div className="rounded-xl border border-border bg-card p-10">
          <EmptyState
            icon={Sparkles}
            title="No Optimization Opportunities Available Yet"
            description="Complete an evaluation first. If Diagnoser identifies a quality issue, the Improver will generate candidate improvements automatically."
            whatYoullGet={["Recommend configuration changes", "Generate an optimized candidate", "Explain expected impact"]}
            cta={{ label: "Run Evaluation", href: "/evaluation" }}
          />
        </div>
      ) : isLoading ? (
        <div
          aria-label="Loading pipeline metrics"
          className="h-40 animate-pulse rounded-xl border border-border bg-card"
        />
      ) : error ? (
        <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/5 p-6 text-sm text-red-600">
          Unable to load pipeline metrics: {error.message}
          <button
            type="button"
            onClick={refetch}
            className="ml-3 rounded-md bg-accent/5 px-3 py-1 text-xs font-medium text-foreground hover:bg-gray-200"
          >
            Retry
          </button>
        </div>
      ) : score && derived ? (
        <>
          {/* AI Improvement Summary -- moved to the top of the story (02-Aug-2026
              review): connects Evaluation's verdict + Diagnoser's finding +
              Improver's proposal into one narrative before the raw config cards. */}
          <AIInsightsCard provider={insightsProvider} sources={["Evaluation", "Diagnoser", "Improver"]} />

          <ImprovementJourney
            currentVersion={pipeline.current_version}
            hasEvaluation={score.unified_score !== null}
            hasFindings={effectiveCodes.length > 0}
            hasSuggestions={derived.changedKeys.length > 0}
            hasGeneratedVariant={Boolean(improvement)}
          />

          <Section id="improve-current" title="Current Configuration">
            {/* ADR-013 Step 4 (07-Aug-2026): reads the real backend
                current_config (already fetched by useImprovement() for
                ImproverAgentOutput below) instead of the client-side
                extractConfig(pipeline) derivation, which hardcoded 4 of 5
                displayed fields regardless of the pipeline's actual config. */}
            <CurrentConfiguration
              version={String(pipeline.current_version)}
              config={improvement?.current_config ?? null}
              score={score}
            />
          </Section>

          {/* Step 3 (ADR-013, 07-Aug-2026): the Improver Agent's real,
              backend-scored candidates are now the PRIMARY recommendation
              view -- each shows real Current -> Proposed values, a real
              reason, and a real (qualitative-only, never fabricated)
              trade-off, all sourced from GET /improve/{run_id}. The
              client-side derivation below (lib/variant.ts) is now shown
              ONLY as an offline fallback when the backend genuinely has no
              candidates yet -- it no longer competes with real data on the
              same page. */}
          <Section id="improve-agent-output" title="Recommended Changes">
            {improvement?.candidates && improvement.candidates.length > 0 ? (
              <ImproverAgentOutput improvement={improvement} pipelineId={pipeline.id} onApplied={refetch} />
            ) : (
              <>
                <p className="mb-3 rounded-xl border border-amber-500/30 bg-amber-500/5 p-4 text-sm text-text-2">
                  The Improver agent has not yet generated a backend-scored candidate for this
                  evaluation run. The recommendations below are an offline, client-side estimate
                  derived from Diagnoser&apos;s findings — not a backend-scored candidate, and not
                  applicable via the Apply button above.
                </p>
                <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
                  <Section id="improve-recs-fallback" title="Client-Side Estimate">
                    <RecommendationList recommendations={derived.recommendations} />
                  </Section>
                  <Section
                    id="improve-compare-fallback"
                    title="Configuration Comparison (offline estimate)"
                  >
                    {derived.changedKeys.length === 0 && (
                      <p className="mb-2 text-xs text-text-3">
                        No configuration changes are proposed for this evaluation run.
                      </p>
                    )}
                    <ComparisonTable
                      current={current}
                      proposed={derived.proposed}
                      changedKeys={derived.changedKeys}
                    />
                  </Section>
                </div>
              </>
            )}
          </Section>

          <Section
            id="improve-predict"
            title="Baseline Metrics"
            description="Current pipeline performance before any optimization is applied. Predicted improvements become available once the proposed variant is evaluated."
          >
            <PredictedImprovements score={score} hasProposedChanges={derived.changedKeys.length > 0} />
          </Section>

          <EvaluationQueue
            pipelineId={pipeline.id}
            hasChanges={derived.changedKeys.length > 0}
            currentVersion={pipeline.current_version}
          />

          <BatchRecommendationsPanel pipelineId={pipeline.id} />
        </>
      ) : null}
    </div>
  );
}

function Section({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description?: string;
  children: React.ReactNode;
}) {
  return (
    <section aria-labelledby={`${id}-heading`}>
      <h2
        id={`${id}-heading`}
        className={description ? "text-xs font-semibold uppercase tracking-wide text-text-3" : "mb-3 text-xs font-semibold uppercase tracking-wide text-text-3"}
      >
        {title}
      </h2>
      {description && <p className="mb-3 text-body normal-case tracking-normal text-text-3">{description}</p>}
      {children}
    </section>
  );
}

function EmptyCard({ children }: { children: React.ReactNode }) {
  return (
    <div className="rounded-xl border border-border bg-card p-10 text-center text-sm text-text-3">
      {children}
    </div>
  );
}
