/**
 * Retrieval Explorer — Chapter 22 Implementation
 * Route: /retrieve
 * Purpose: Inspect and test the 4-stage retrieval pipeline
 * Team: Team 9 (Saurabh Kumar, Manju Yadav)
 * Task: E-10
 */

'use client';

import { useState } from 'react';
import { QueryPanel } from '@/components/retrieval/QueryPanel';
import { RetrievalPipeline } from '@/components/retrieval/RetrievalPipeline';
import { SearchResults } from '@/components/retrieval/SearchResults';
import { MetricsDashboard } from '@/components/retrieval/MetricsDashboard';
import { DebugPanel } from '@/components/retrieval/DebugPanel';
import { AppShell } from '@/components/layout/AppShell';
import { WorkspaceHero, type WorkspaceHeroMetric } from '@/components/layout/WorkspaceHero';
import { apiClient } from '@/services/api-client';
import { formatScorePercent } from '@/lib/score';
import type { RetrievalRequest, RetrievalResult } from '@/types';

export default function RetrievePage() {
  const [isLoading, setIsLoading] = useState(false);
  const [result, setResult] = useState<RetrievalResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleExecuteRetrieval = async (request: RetrievalRequest) => {
    setIsLoading(true);
    setError(null);

    try {
      const data = await apiClient.queryRetrieval(request);
      setResult(data);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Retrieval failed — please try again.';
      setError(message);
      console.error('Retrieval failed:', err);
    } finally {
      setIsLoading(false);
    }
  };

  // Right-panel "Retrieval Overview" -- this page is ad-hoc query testing,
  // not a monitored workspace with a real history log, so there is no real
  // fleet-wide "searches today" or "average recall" figure to show (no
  // backend endpoint for that, and inventing one would violate the no-
  // fabrication rule). Metrics reflect the single most recent test query
  // instead, disclosed via snapshotScope rather than presented as an
  // aggregate.
  const heroMetrics: WorkspaceHeroMetric[] = result
    ? [
        { label: "Chunks Retrieved", value: result.retrieved_chunks.length },
        { label: "Latency", value: `${result.total_latency_ms}ms` },
        { label: "Recall@5", value: result.recall_at_5_measured ? formatScorePercent(result.recall_at_5) : "Not measured" },
        { label: "Strategy", value: result.retrieval_strategy },
      ]
    : [
        { label: "Chunks Retrieved", value: "—" },
        { label: "Latency", value: "—" },
        { label: "Recall@5", value: "—" },
        { label: "Strategy", value: "—" },
      ];

  return (
    <AppShell mode="builder" hideHeaderBar>
      <div className="p-4 md:p-6">
        <div className="mb-6">
          <WorkspaceHero
            category="Retrieval"
            title="Retrieval Explorer"
            description="Inspect every stage of the retrieval pipeline — from query rewrite to final context delivery."
            snapshotTitle="Retrieval Overview"
            snapshotScope={result ? "Last query" : undefined}
            metrics={heroMetrics}
            snapshotFooter={result ? undefined : "Run a query below to see live retrieval metrics."}
          />
        </div>
        {/* Main Content */}
        <div className="grid grid-cols-1 gap-6">
          {/* Query Panel */}
          <QueryPanel onExecute={handleExecuteRetrieval} isLoading={isLoading} />

          {/* Error state */}
          {error && (
            <div className="p-4 rounded-lg bg-red-500/10 border border-red-500/20 text-sm text-red-600">
              {error}
            </div>
          )}

          {/* Results Section - Only shown after query execution */}
          {result && (
            <>
              {/* Retrieval Pipeline Visualization */}
              <RetrievalPipeline stages={result.stages} />

              {/* Search Results */}
              <SearchResults chunks={result.retrieved_chunks} rawQuery={result.raw_query} />

              {/* Metrics Dashboard */}
              <MetricsDashboard result={result} />

              {/* Debug Panel - Collapsible */}
              <DebugPanel result={result} />
            </>
          )}
        </div>
      </div>
    </AppShell>
  );
}
