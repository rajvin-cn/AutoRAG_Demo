"use client";

import { ExternalLink, FlaskConical } from "lucide-react";

import { scoreColorClasses, formatScorePercent } from "@/lib/score";
import { MLFLOW_URL, mlflowExperimentName } from "@/lib/mlflow";
import { formatLatency } from "@/lib/format";
import { Timestamp } from "@/components/ui/timestamp";
import { EmptyState } from "@/components/ui/empty-state";
import type { ExperimentRecord, ExperimentStatus } from "@/lib/experiments";

const STATUS_INFO: Record<ExperimentStatus, string> = {
  completed: "Evaluation finished successfully.",
  running: "Evaluation is currently in progress.",
  failed: "Evaluation did not complete successfully.",
  promoted: "This experiment's pipeline configuration has been promoted to production.",
  archived: "Historical experiment retained for comparison, no longer active.",
};

interface Props {
  records: ExperimentRecord[];
  selectedIds: Set<string>;
  onToggle: (id: string) => void;
}

const STATUS_CLASSES: Record<ExperimentStatus, string> = {
  completed: "text-green-400 bg-green-900/30",
  running: "text-blue-400 bg-blue-900/30",
  failed: "text-red-400 bg-red-900/30",
  promoted: "text-purple-400 bg-purple-900/30",
  archived: "text-text-3 bg-accent/5",
};

export function ExperimentsTable({ records, selectedIds, onToggle }: Props) {
  if (records.length === 0) {
    return (
      <div className="rounded-lg border border-border">
        <EmptyState
          icon={FlaskConical}
          title="No Experiments Yet"
          description="Run an evaluation to record your first experiment for this pipeline."
          whatYoullGet={["Compare configurations", "Benchmark quality and cost", "Identify the best version"]}
          cta={{ label: "Run Evaluation", href: "/evaluation" }}
        />
      </div>
    );
  }

  const bestScore = records.reduce<number | null>(
    (max, r) => (r.unifiedScore !== null && (max === null || r.unifiedScore > max) ? r.unifiedScore : max),
    null,
  );
  const bestId =
    bestScore !== null ? records.find((r) => r.unifiedScore === bestScore)?.id : undefined;

  return (
    <div className="overflow-x-auto rounded-lg border border-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-border bg-card text-left text-xs font-medium uppercase tracking-wide text-text-3">
            <th className="px-4 py-3 w-8">
              <span className="sr-only">Select</span>
            </th>
            <th className="px-4 py-3">Pipeline</th>
            <th className="px-4 py-3">Version</th>
            <th className="px-4 py-3" title="The LLM provider and model used to generate answers for this experiment.">
              Provider / Model ⓘ
            </th>
            <th className="px-4 py-3">Status</th>
            <th className="px-4 py-3 text-right" title="Overall quality score combining retrieval and answer-generation metrics.">
              Unified Score ⓘ
            </th>
            <th className="px-4 py-3 text-right" title="Whether the answer is grounded in the retrieved documents, not invented.">
              Faithfulness ⓘ
            </th>
            <th className="px-4 py-3 text-right" title="Percentage of expected context retrieved within the top five results. Requires Expected Context in the Golden Dataset.">
              Recall@5 ⓘ
            </th>
            <th className="px-4 py-3 text-right">Latency (p95)</th>
            <th className="px-4 py-3 text-right">Cost / Query</th>
            <th className="px-4 py-3">Date</th>
            <th className="px-4 py-3" title="Opens the corresponding MLflow experiment for detailed metrics, parameters, and artifacts.">
              MLflow ⓘ
            </th>
          </tr>
        </thead>
        <tbody className="divide-y divide-neutral-800">
          {records.map((rec) => {
            const isBest = rec.id === bestId;
            const isRunning = rec.status === "running";
            const isArchived = rec.status === "archived";
            return (
              <tr
                key={rec.id}
                className={`transition-colors hover:bg-accent/10 ${
                  isBest
                    ? "bg-emerald-500/10 ring-1 ring-inset ring-emerald-400/30"
                    : isRunning
                      ? "bg-blue-500/5"
                      : isArchived
                        ? "bg-accent/5 opacity-60"
                        : "bg-accent/5"
                }`}
              >
                <td className="px-4 py-3">
                  <input
                    type="checkbox"
                    aria-label={`Select ${rec.pipelineName} v${rec.version}`}
                    checked={selectedIds.has(rec.id)}
                    onChange={() => onToggle(rec.id)}
                    className="rounded border-border bg-accent/5 text-orange-500"
                  />
                </td>
                <td className="px-4 py-3 font-medium text-neutral-100">
                  {rec.pipelineName}
                  {isBest && (
                    <span className="ml-2 rounded-full border border-emerald-400/40 bg-emerald-500/15 px-1.5 py-0.5 text-[10px] font-bold uppercase text-emerald-500">
                      Best
                    </span>
                  )}
                </td>
                <td className="px-4 py-3 font-mono text-text-2">v{rec.version}</td>
                <td className="px-4 py-3 font-mono text-xs text-text-2">{rec.provider ?? "Not available"}</td>
                <td className="px-4 py-3">
                  <span
                    title={STATUS_INFO[rec.status]}
                    className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-medium ${STATUS_CLASSES[rec.status]}`}
                  >
                    {rec.status}
                  </span>
                </td>
                <td className="px-4 py-3 text-right font-mono">
                  {rec.unifiedScore !== null ? (
                    <span
                      className={`inline-flex items-center rounded px-2 py-0.5 text-xs font-semibold ${scoreColorClasses(rec.unifiedScore)}`}
                    >
                      {formatScorePercent(rec.unifiedScore)}
                    </span>
                  ) : (
                    <span className="text-neutral-600">Not measured</span>
                  )}
                </td>
                <td className="px-4 py-3 text-right font-mono text-text-2">
                  {rec.faithfulness !== null ? formatScorePercent(rec.faithfulness) : "Not measured"}
                </td>
                <td className="px-4 py-3 text-right font-mono text-text-2">
                  {rec.recallAt5 !== null ? formatScorePercent(rec.recallAt5) : "Not measured"}
                </td>
                <td className="px-4 py-3 text-right font-mono text-text-2">
                  {rec.latencyMs !== null ? formatLatency(rec.latencyMs) : "Not measured"}
                </td>
                <td className="px-4 py-3 text-right font-mono text-text-2">
                  {rec.costUsd !== null ? `$${rec.costUsd.toFixed(4)} / query` : "Not available"}
                </td>
                <td className="px-4 py-3 font-mono text-text-3">
                  <Timestamp iso={rec.createdAt} />
                </td>
                <td className="px-4 py-3">
                  <a
                    href={MLFLOW_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    title={`Search this experiment in MLflow: ${mlflowExperimentName(rec.pipelineId)}`}
                    className="inline-flex items-center gap-1 text-xs font-medium text-accent hover:underline"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Open
                  </a>
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
