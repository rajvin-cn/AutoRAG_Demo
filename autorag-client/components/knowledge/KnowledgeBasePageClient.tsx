"use client";

/**
 * Knowledge Base — /knowledge (rewritten 12-Jul-2026).
 *
 * The previous 655-line version of this file fabricated its entire dataset
 * (hardcoded fake collections, a random-scattered UMAP embedding plot, a fake
 * document in the Metadata Inspector, fake storage growth charts) via inline
 * styles bypassing the app's CSS entirely. It also never used a full, real,
 * already-built implementation that was sitting unused: SummaryCards,
 * CollectionsTable, IndexHealthCard, StorageAnalytics, MetadataInspector,
 * EmbeddingViewer (all real, DocumentDetail-backed — see lib/knowledge.ts),
 * plus SemanticSearch/ChunkResultList (real GET /query retrieval). This
 * version wires all of them up for real.
 *
 * N+1 fetch note: chunk/embedding-status detail only exists on
 * GET /documents/{id}, not the list endpoint, so building full stats means
 * fetching every document's detail individually. Acceptable for the expected
 * per-pipeline document counts in this MVP; would need a batched detail
 * endpoint if that assumption changes.
 */

import { useEffect, useState } from "react";
import { BookOpen } from "lucide-react";

import { apiClient } from "@/services/api-client";
import { usePipelines } from "@/hooks/use-pipelines";
import { PageHeader } from "@/components/ui/page-header";
import { SemanticSearch } from "@/components/knowledge/SemanticSearch";
import { ChunkResultList } from "@/components/knowledge/ChunkResultList";
import { SummaryCards } from "@/components/knowledge/SummaryCards";
import { CollectionsTable } from "@/components/knowledge/CollectionsTable";
import { IndexHealthCard } from "@/components/knowledge/IndexHealthCard";
import { StorageAnalytics } from "@/components/knowledge/StorageAnalytics";
import { MetadataInspector } from "@/components/knowledge/MetadataInspector";
import { EmbeddingViewer } from "@/components/knowledge/EmbeddingViewer";
import {
  computeKnowledgeStats,
  computeIndexHealth,
  deriveCollections,
  statusDistribution,
} from "@/lib/knowledge";
import type { Document, DocumentDetail, RetrievedChunk } from "@/types";

export function KnowledgeBasePageClient() {
  const { pipelines } = usePipelines();

  // ── Documents + details (real, N+1 — see file header) ──────────────────────
  const [documents, setDocuments] = useState<Document[]>([]);
  const [details, setDetails] = useState<DocumentDetail[]>([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<DocumentDetail | null>(null);

  useEffect(() => {
    let mounted = true;
    setDocsLoading(true);
    apiClient
      .listDocuments()
      .then(async (res) => {
        if (!mounted) return;
        setDocuments(res.documents);
        const fetched = await Promise.all(
          res.documents.map((d) => apiClient.getDocument(d.id).catch(() => null)),
        );
        if (!mounted) return;
        const okDetails = fetched.filter((d): d is DocumentDetail => d !== null);
        setDetails(okDetails);
        setSelectedDetail(okDetails[0] ?? null);
      })
      .finally(() => {
        if (mounted) setDocsLoading(false);
      });
    return () => {
      mounted = false;
    };
  }, []);

  const stats = computeKnowledgeStats(documents, details);
  const health = computeIndexHealth(details);
  const collections = deriveCollections(details);
  const distribution = statusDistribution(documents);

  const collectionDetails = selectedCollection
    ? details.filter((d) => (d.categories?.length ? d.categories : ["Uncategorized"]).includes(selectedCollection))
    : details;

  // ── Semantic search (real POST /retrieve) ─────────────────────────────────────
  const [pipelineId, setPipelineId] = useState<string | null>(null);
  const [chunks, setChunks] = useState<RetrievedChunk[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<Error | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastQuery, setLastQuery] = useState("");

  async function runSearch(query: string) {
    if (!pipelineId) return;
    setIsSearching(true);
    setSearchError(null);
    setLastQuery(query);
    try {
      const result = await apiClient.queryRetrieval({ pipeline_id: pipelineId, query });
      setChunks(result.retrieved_chunks);
      setHasSearched(true);
    } catch (err) {
      setSearchError(err instanceof Error ? err : new Error("Search failed"));
    } finally {
      setIsSearching(false);
    }
  }

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Retrieve"
        icon={BookOpen}
        title="Knowledge Base"
        description="Real document, chunk, and embedding stats — plus semantic search over a pipeline's indexed knowledge."
      />

      <SummaryCards stats={stats} isLoading={docsLoading} />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <CollectionsTable
            collections={collections}
            selected={selectedCollection}
            onSelect={setSelectedCollection}
            isLoading={docsLoading}
          />
        </div>
        <IndexHealthCard health={health} />
      </div>

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <StorageAnalytics storageBytes={stats.storageBytes} distribution={distribution} />
        <MetadataInspector detail={selectedDetail} />
        <EmbeddingViewer detail={selectedDetail} />
      </div>

      {collectionDetails.length > 0 && (
        <div className="flex flex-wrap gap-2">
          {collectionDetails.map((d) => (
            <button
              key={d.id}
              type="button"
              onClick={() => setSelectedDetail(d)}
              className={`truncate rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
                selectedDetail?.id === d.id
                  ? "border-[#5B5CE2] bg-[#5B5CE2]/5 text-blue-400"
                  : "border-white/10 bg-[#0F1629] text-slate-400 hover:bg-white/[0.03]"
              }`}
              title={d.file_name}
            >
              {d.file_name}
            </button>
          ))}
        </div>
      )}

      <section aria-labelledby="kb-search-heading" className="space-y-4">
        <h2 id="kb-search-heading" className="eyebrow">
          Semantic Search
        </h2>
        <SemanticSearch
          pipelines={pipelines}
          pipelineId={pipelineId}
          onPipelineChange={setPipelineId}
          onSearch={runSearch}
          isSearching={isSearching}
        />
        <ChunkResultList
          chunks={chunks}
          isLoading={isSearching}
          error={searchError}
          hasSearched={hasSearched}
          onRetry={() => runSearch(lastQuery)}
        />
      </section>
    </div>
  );
}
