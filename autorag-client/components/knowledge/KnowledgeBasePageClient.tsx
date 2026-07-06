"use client";

/**
 * Knowledge Base — client container (Chapter 32). Mirrors F-17 Documents:
 * TanStack Query (§32.20) against apiClient, components receive data via props.
 *
 * No /knowledge/* backend exists, so everything is composed from the real
 * Documents + Retrieval endpoints (see lib/knowledge.ts for the full rationale).
 */

import { useMemo, useState } from "react";
import { useQuery } from "@tanstack/react-query";

import { apiClient } from "@/services/api-client";
import {
  computeIndexHealth,
  computeKnowledgeStats,
  deriveCollections,
  statusDistribution,
} from "@/lib/knowledge";
import type { DocumentDetail, PipelineWithRun } from "@/types";
import { SummaryCards } from "./SummaryCards";
import { SemanticSearch } from "./SemanticSearch";
import { ChunkResultList } from "./ChunkResultList";
import { CollectionsTable } from "./CollectionsTable";
import { MetadataInspector } from "./MetadataInspector";
import { EmbeddingViewer } from "./EmbeddingViewer";
import { IndexHealthCard } from "./IndexHealthCard";
import { StorageAnalytics } from "./StorageAnalytics";

/**
 * Chunk counts live only on DocumentDetail (one GET per document). Bound the
 * fan-out so large corpora don't fire unbounded parallel requests (§32.26).
 * Summary/health figures are computed over this indexed sample.
 */
const MAX_DETAIL_DOCS = 60;

export function KnowledgeBasePageClient() {
  const [pipelineId, setPipelineId] = useState<string | null>(null);
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [submittedQuery, setSubmittedQuery] = useState<string | null>(null);

  // ── Documents (list) ────────────────────────────────────────────────────────
  const { data: documents = [], isLoading: docsLoading } = useQuery({
    queryKey: ["kb-documents"],
    queryFn: async () => {
      const response = await apiClient.listDocuments();
      return response.documents;
    },
  });

  // ── Document details (bounded fan-out for chunk/index/metadata data) ──────────
  const detailIds = useMemo(
    () => documents.slice(0, MAX_DETAIL_DOCS).map((d) => d.id),
    [documents],
  );

  const { data: details = [], isLoading: detailsLoading } = useQuery({
    queryKey: ["kb-details", detailIds],
    queryFn: () => Promise.all(detailIds.map((id) => apiClient.getDocument(id))),
    enabled: detailIds.length > 0,
  });

  // ── Pipelines (for semantic-search scope) ─────────────────────────────────────
  const { data: pipelines = [] } = useQuery<PipelineWithRun[]>({
    queryKey: ["kb-pipelines"],
    queryFn: async () => {
      const list = await apiClient.listPipelines();
      return list.map((p) => ({ ...p, latest_run: null }));
    },
  });

  // Default the pipeline selector to the first available pipeline.
  const effectivePipelineId = pipelineId ?? pipelines[0]?.id ?? null;

  // ── Semantic search (real 4-stage retrieval) ──────────────────────────────────
  const {
    data: searchResult,
    isFetching: isSearching,
    error: searchError,
    refetch: refetchSearch,
  } = useQuery({
    queryKey: ["kb-search", effectivePipelineId, submittedQuery],
    queryFn: () => apiClient.queryRetrieval(submittedQuery as string, effectivePipelineId as string),
    enabled: Boolean(submittedQuery) && Boolean(effectivePipelineId),
  });

  // ── Derived (pure) ────────────────────────────────────────────────────────────
  const stats = useMemo(() => computeKnowledgeStats(documents, details), [documents, details]);
  const collections = useMemo(() => deriveCollections(details), [details]);
  const health = useMemo(() => computeIndexHealth(details), [details]);
  const distribution = useMemo(() => statusDistribution(documents), [documents]);

  // Inspected document: first doc of the selected collection, else first overall.
  const inspectedDetail = useMemo<DocumentDetail | null>(() => {
    if (details.length === 0) return null;
    if (!selectedCollection) return details[0];
    const match = details.find((d) =>
      (d.categories?.length ? d.categories : ["Uncategorized"]).includes(selectedCollection),
    );
    return match ?? details[0];
  }, [details, selectedCollection]);

  const aggregatesLoading = docsLoading || detailsLoading;

  return (
    <div className="space-y-6">
      <SummaryCards stats={stats} isLoading={aggregatesLoading} />

      <SemanticSearch
        pipelines={pipelines}
        pipelineId={effectivePipelineId}
        onPipelineChange={setPipelineId}
        onSearch={setSubmittedQuery}
        isSearching={isSearching}
      />

      {submittedQuery !== null && (
        <ChunkResultList
          chunks={searchResult?.chunks ?? []}
          isLoading={isSearching}
          error={searchError instanceof Error ? searchError : null}
          hasSearched={submittedQuery !== null}
          onRetry={() => void refetchSearch()}
        />
      )}

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1.4fr_1fr]">
        <section aria-labelledby="kb-collections-heading">
          <h2 id="kb-collections-heading" className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-400">
            Collections
          </h2>
          <CollectionsTable
            collections={collections}
            selected={selectedCollection}
            onSelect={setSelectedCollection}
            isLoading={aggregatesLoading}
          />
        </section>

        <div className="space-y-6">
          <MetadataInspector detail={inspectedDetail} />
          <EmbeddingViewer detail={inspectedDetail} />
        </div>
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <IndexHealthCard health={health} />
        <StorageAnalytics storageBytes={stats.storageBytes} distribution={distribution} />
      </div>
    </div>
  );
}
