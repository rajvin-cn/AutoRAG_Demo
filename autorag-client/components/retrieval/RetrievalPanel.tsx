"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AlertCircle } from "lucide-react";

import { QueryInput } from "@/components/retrieval/QueryInput";
import { RewrittenQueryDisplay } from "@/components/retrieval/RewrittenQueryDisplay";
import { PipelineStageVisual } from "@/components/retrieval/PipelineStageVisual";
import { ChunkList } from "@/components/retrieval/ChunkList";
import { LatencyMetrics } from "@/components/retrieval/LatencyMetrics";
import { DebugConsole } from "@/components/retrieval/DebugConsole";
import { apiClient } from "@/services/api-client";
import type { Pipeline, RetrievalResult } from "@/types";

export function RetrievalPanel() {
  const [query, setQuery] = useState("");
  const [pipelineId, setPipelineId] = useState("");
  const [pipelines, setPipelines] = useState<Pipeline[]>([]);
  const [result, setResult] = useState<RetrievalResult | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const mountedRef = useRef(true);

  // Load pipeline list for the selector
  useEffect(() => {
    mountedRef.current = true;
    apiClient
      .listPipelines()
      .then((list) => {
        if (!mountedRef.current) return;
        setPipelines(list);
        if (list[0]) setPipelineId(list[0].id);
      })
      .catch(() => {
        // Non-fatal — user can type a pipeline ID manually
      });
    return () => {
      mountedRef.current = false;
    };
  }, []);

  const runRetrieval = useCallback(async () => {
    if (!query.trim() || !pipelineId.trim()) return;
    setIsLoading(true);
    setError(null);
    setResult(null);
    try {
      const data = await apiClient.queryRetrieval(query.trim(), pipelineId.trim());
      if (!mountedRef.current) return;
      setResult(data);
    } catch (err) {
      if (!mountedRef.current) return;
      setError(
        err instanceof Error ? err.message : "Retrieval failed. Please try again.",
      );
    } finally {
      if (mountedRef.current) setIsLoading(false);
    }
  }, [query, pipelineId]);

  function handleClear() {
    setQuery("");
    setResult(null);
    setError(null);
  }

  return (
    <div className="space-y-6">
      {/* Pipeline selector */}
      <div className="rounded-xl border border-gray-200 bg-white p-4">
        <label
          htmlFor="pipeline-select"
          className="mb-2 block text-xs font-semibold uppercase tracking-wide text-gray-500"
        >
          Pipeline
        </label>
        {pipelines.length > 0 ? (
          <select
            id="pipeline-select"
            value={pipelineId}
            onChange={(e) => {
              setPipelineId(e.target.value);
              setResult(null);
            }}
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800 focus:border-accent focus:outline-none sm:max-w-sm"
          >
            {pipelines.map((p) => (
              <option key={p.id} value={p.id}>
                {p.name ?? p.id} — v{p.version} ({p.status})
              </option>
            ))}
          </select>
        ) : (
          <input
            id="pipeline-select"
            type="text"
            value={pipelineId}
            onChange={(e) => setPipelineId(e.target.value)}
            placeholder="Enter pipeline ID…"
            className="w-full rounded-md border border-gray-200 bg-gray-50 px-3 py-2 text-sm text-gray-800 placeholder:text-gray-400 focus:border-accent focus:outline-none sm:max-w-sm"
          />
        )}
      </div>

      {/* Query panel (left) + pipeline stage visualization (right) */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-xl border border-gray-200 bg-white p-4">
          <QueryInput
            value={query}
            onChange={setQuery}
            onSubmit={runRetrieval}
            onClear={handleClear}
            isLoading={isLoading}
          />
        </div>

        <div>
          {result ? (
            <PipelineStageVisual stages={result.stages} />
          ) : (
            <div className="flex h-full min-h-[120px] items-center justify-center rounded-xl border border-dashed border-gray-200 bg-white p-6 text-center">
              <p className="text-sm text-gray-400">
                Pipeline stages appear here after running a query.
              </p>
            </div>
          )}
        </div>
      </div>

      {/* Error state */}
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-status-error/30 bg-status-error/10 p-4"
        >
          <AlertCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-status-error"
            aria-hidden="true"
          />
          <p className="text-sm text-status-error">{error}</p>
        </div>
      )}

      {/* Rewritten query — shown after a successful run */}
      {result && (
        <RewrittenQueryDisplay
          original={result.original_query}
          rewritten={result.rewritten_query}
        />
      )}

      {/* Retrieved chunks */}
      <section aria-label="Retrieved chunks">
        <h2 className="mb-3 text-sm font-semibold text-gray-700">
          Retrieved Chunks
          {result && (
            <span className="ml-2 font-normal text-gray-400">
              ({result.chunks.length})
            </span>
          )}
        </h2>
        <ChunkList chunks={result?.chunks ?? []} isLoading={isLoading} />
      </section>

      {/* Latency breakdown */}
      {result && (
        <LatencyMetrics
          stages={result.stages}
          totalLatencyMs={result.metrics.total_latency_ms}
          totalTokens={result.metrics.retrieved_tokens}
        />
      )}

      {/* Debug console (collapsible) */}
      {result && <DebugConsole result={result} />}
    </div>
  );
}
