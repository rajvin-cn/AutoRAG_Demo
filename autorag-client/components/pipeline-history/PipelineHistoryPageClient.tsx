"use client";

/**
 * Pipeline Version History — client container (Chapter 34).
 *
 * No /pipelines/{id}/versions|history endpoint exists, so versions are the
 * sibling pipelines of the same project (usePipelines({ projectId }), enriched
 * with each version's latest-run score). Deployment History (§34.12) is the real
 * E-12 endpoint, rendered via the reused DeploymentHistory component. Restore
 * (§34.13), Change Log reasons (§34.10), and AI Improvement History (§34.14) are
 * omitted — no backing endpoints (documented, not faked).
 */

import { useEffect, useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";

import { apiClient } from "@/services/api-client";
import { usePipelines } from "@/hooks/use-pipelines";
import { sortVersionsDesc } from "@/lib/pipeline-history";
import { DeploymentHistory } from "@/components/deployment/DeploymentHistory";
import { VersionTimeline } from "./VersionTimeline";
import { VersionTable } from "./VersionTable";
import { VersionComparison } from "./VersionComparison";

interface PipelineHistoryPageClientProps {
  pipelineId: string;
}

export function PipelineHistoryPageClient({ pipelineId }: PipelineHistoryPageClientProps) {
  // Resolve the pipeline's project to scope the version list.
  const { data: detail, isLoading: detailLoading, error: detailError } = useQuery({
    queryKey: ["pipeline-detail", pipelineId],
    queryFn: () => apiClient.getPipeline(pipelineId),
  });
  const projectId = detail?.pipeline.project_id;

  const { pipelines, isLoading: versionsLoading } = usePipelines({ projectId });
  const versions = useMemo(() => sortVersionsDesc(pipelines), [pipelines]);

  // Deployment history (real E-12 endpoint).
  const {
    data: deployHistory,
    isLoading: deployLoading,
    error: deployError,
    refetch: refetchDeploy,
  } = useQuery({
    queryKey: ["pipeline-deployments", pipelineId],
    queryFn: () => apiClient.getDeploymentHistory(pipelineId),
  });

  // Compare selection — seed with the two newest versions once they load.
  const [compareIds, setCompareIds] = useState<string[]>([]);
  useEffect(() => {
    if (compareIds.length === 0 && versions.length > 0) {
      setCompareIds(versions.slice(0, 2).map((v) => v.id));
    }
  }, [versions, compareIds.length]);

  const toggleCompare = (id: string) => {
    setCompareIds((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 2) return prev;
      return [...prev, id];
    });
  };

  const versionA = versions.find((v) => v.id === compareIds[0]) ?? null;
  const versionB = versions.find((v) => v.id === compareIds[1]) ?? null;

  if (detailError) {
    return (
      <div role="alert" className="rounded-xl border border-red-500/40 bg-red-500/5 p-6 text-sm text-red-300">
        Unable to load pipeline: {detailError instanceof Error ? detailError.message : "unknown error"}
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <header>
        <h1 className="text-2xl font-bold text-slate-50">
          Pipeline Version History
          {detail && <span className="ml-2 font-mono text-base text-slate-400">v{detail.pipeline.version}</span>}
        </h1>
        <p className="mt-1 text-sm text-slate-400">
          Every version of this pipeline&apos;s project, its configuration diffs, and deployment history.
          {detail && ` ${detail.version_count} version${detail.version_count === 1 ? "" : "s"} total.`}
        </p>
        <Link href="/audit" className="mt-2 inline-block text-xs text-accent hover:text-accent-light">
          View full audit trail →
        </Link>
      </header>

      <VersionTimeline versions={versions} currentId={pipelineId} />

      <section aria-labelledby="ph-inventory">
        <h2 id="ph-inventory" className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Version Inventory
        </h2>
        <VersionTable
          versions={versions}
          currentId={pipelineId}
          compareIds={compareIds}
          onToggleCompare={toggleCompare}
          isLoading={detailLoading || versionsLoading}
        />
      </section>

      <section aria-labelledby="ph-compare">
        <h2 id="ph-compare" className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Configuration Comparison
        </h2>
        <VersionComparison versionA={versionA} versionB={versionB} />
      </section>

      <section aria-labelledby="ph-deploy">
        <h2 id="ph-deploy" className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
          Deployment History
        </h2>
        <DeploymentHistory
          deployments={deployHistory?.deployments ?? []}
          isLoading={deployLoading}
          error={deployError instanceof Error ? deployError : null}
          onRetry={() => void refetchDeploy()}
        />
      </section>
    </div>
  );
}
