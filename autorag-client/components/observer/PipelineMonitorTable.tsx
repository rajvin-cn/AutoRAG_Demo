"use client";

/**
 * Monitored Pipelines — Chapter 27.8 (repurposed). The spec's "Production Query
 * Stream" needs a per-query log endpoint that does not exist, so rather than fake
 * individual queries this shows each monitored pipeline's real latest-run
 * telemetry: Unified Score, latency, cost, provider, status, and failure codes.
 */

import Link from "next/link";

import { Card } from "@/components/ui/card";
import { formatScore, scoreColorClasses } from "@/lib/score";
import { formatCost, formatLatencyMs, pipelineLabel, type PipelineTelemetry } from "@/lib/observer";

interface PipelineMonitorTableProps {
  telemetry: PipelineTelemetry[];
  isLoading: boolean;
}

export function PipelineMonitorTable({ telemetry, isLoading }: PipelineMonitorTableProps) {
  if (isLoading) {
    return <Card className="h-56 animate-pulse bg-gray-50" />;
  }

  if (telemetry.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-gray-500">No pipelines to monitor yet.</Card>
    );
  }

  return (
    <Card className="overflow-x-auto p-0">
      <table className="w-full min-w-[720px] text-sm">
        <caption className="sr-only">Monitored pipelines with latest-run telemetry</caption>
        <thead>
          <tr className="border-b border-gray-200 text-left text-xs uppercase tracking-wide text-gray-400">
            <th scope="col" className="px-4 py-3 font-medium">Pipeline</th>
            <th scope="col" className="px-4 py-3 font-medium">Unified Score</th>
            <th scope="col" className="px-4 py-3 font-medium">Latency p95</th>
            <th scope="col" className="px-4 py-3 font-medium">Cost / Query</th>
            <th scope="col" className="px-4 py-3 font-medium">Provider</th>
            <th scope="col" className="px-4 py-3 font-medium">Failures</th>
          </tr>
        </thead>
        <tbody>
          {telemetry.map(({ pipeline, score }) => (
            <tr key={pipeline.id} className="border-b border-gray-200/50 last:border-0 hover:bg-gray-50">
              <th scope="row" className="px-4 py-3 text-left font-medium text-gray-700">
                <Link href={`/pipelines/${pipeline.id}/history`} className="hover:text-accent">
                  {pipelineLabel(pipeline)}
                </Link>
                <span className="ml-2 text-[10px] uppercase text-gray-400">{pipeline.status}</span>
              </th>
              <td className="px-4 py-3">
                {score && score.unified_score !== null ? (
                  <span className={`inline-flex rounded px-2 py-0.5 text-xs font-semibold ${scoreColorClasses(score.unified_score)}`}>
                    {formatScore(score.unified_score)}
                  </span>
                ) : (
                  <span className="text-gray-400">—</span>
                )}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-gray-600">
                {score ? formatLatencyMs(score.latency_p95_ms) : "—"}
              </td>
              <td className="px-4 py-3 font-mono text-xs text-gray-600">
                {score ? formatCost(score.cost_per_query_usd) : "—"}
              </td>
              <td className="px-4 py-3 text-xs text-gray-500">{score?.llm_provider_used ?? "—"}</td>
              <td className="px-4 py-3">
                {score && score.failure_taxonomy.length > 0 ? (
                  <span className="font-mono text-xs text-red-500">{score.failure_taxonomy.join(", ")}</span>
                ) : (
                  <span className="text-xs text-green-400">none</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </Card>
  );
}
