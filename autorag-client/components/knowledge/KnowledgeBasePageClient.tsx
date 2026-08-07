"use client";

/**
 * Knowledge Base — /knowledge (rewritten 12-Jul-2026, reorganized into a
 * unified Health section 24-Jul-2026 per Evaluation Center gap-closure).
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
 * 24-Jul-2026: reorganized into three tabs (Health / Documents / Search) so
 * Storage, Index, Collection Health, and Failed Documents read as one
 * "Knowledge Health" story instead of scattered cards. Chunking and
 * Embeddings aggregate analytics have NO backing data today (no chunk-
 * strategy distribution or per-document embedding cost/time capture exists
 * in the backend) — shown as an honest "Not yet available" state
 * (NotYetAvailableCard), never fabricated.
 *
 * N+1 fetch note: chunk/embedding-status detail only exists on
 * GET /documents/{id}, not the list endpoint, so building full stats means
 * fetching every document's detail individually. Acceptable for the expected
 * per-pipeline document counts in this MVP; would need a batched detail
 * endpoint if that assumption changes.
 */

import { useCallback, useEffect, useState } from "react";
import { Layers, Sparkles, FileText, LayoutDashboard, FolderOpen, Search, Tag, HeartPulse } from "lucide-react";

import { apiClient } from "@/services/api-client";
import { usePipelines } from "@/hooks/use-pipelines";
import { WorkspaceHero, type WorkspaceHeroMetric } from "@/components/layout/WorkspaceHero";
import { Tabs } from "@/components/ui/tabs";
import { SemanticSearch } from "@/components/knowledge/SemanticSearch";
import { ChunkResultList } from "@/components/knowledge/ChunkResultList";
import { AiSummaryPanel } from "@/components/knowledge/AiSummaryPanel";
import { RetrievalPipeline } from "@/components/retrieval/RetrievalPipeline";
import { CollectionsTable } from "@/components/knowledge/CollectionsTable";
import { IndexHealthCard } from "@/components/knowledge/IndexHealthCard";
import { FailedDocumentsPanel } from "@/components/knowledge/FailedDocumentsPanel";
import { StorageAnalytics } from "@/components/knowledge/StorageAnalytics";
import { MetadataInspector } from "@/components/knowledge/MetadataInspector";
import { EmbeddingViewer } from "@/components/knowledge/EmbeddingViewer";
import { NotYetAvailableCard } from "@/components/knowledge/NotYetAvailableCard";
import {
  computeKnowledgeStats,
  computeIndexHealth,
  deriveCollections,
  statusDistribution,
} from "@/lib/knowledge";
import { relativeTime } from "@/lib/format";
import type { Document, DocumentDetail, RetrievedChunk, RetrievalStage } from "@/types";

type Tab = "overview" | "collections" | "documents" | "search" | "metadata" | "health";

export function KnowledgeBasePageClient() {
  const { pipelines } = usePipelines();
  const [tab, setTab] = useState<Tab>("overview");

  // ── Documents + details (real, N+1 — see file header) ──────────────────────
  const [documents, setDocuments] = useState<Document[]>([]);
  const [details, setDetails] = useState<DocumentDetail[]>([]);
  const [docsLoading, setDocsLoading] = useState(true);
  const [selectedCollection, setSelectedCollection] = useState<string | null>(null);
  const [selectedDetail, setSelectedDetail] = useState<DocumentDetail | null>(null);

  const loadDocuments = useCallback(async () => {
    setDocsLoading(true);
    try {
      const res = await apiClient.listDocuments();
      setDocuments(res.documents);
      const fetched = await Promise.all(
        res.documents.map((d) => apiClient.getDocument(d.id).catch(() => null)),
      );
      const okDetails = fetched.filter((d): d is DocumentDetail => d !== null);
      setDetails(okDetails);
      setSelectedDetail((prev) => okDetails.find((d) => d.id === prev?.id) ?? okDetails[0] ?? null);
    } finally {
      setDocsLoading(false);
    }
  }, []);

  useEffect(() => {
    void loadDocuments();
  }, [loadDocuments]);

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
  const [stages, setStages] = useState<RetrievalStage[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [searchError, setSearchError] = useState<Error | null>(null);
  const [hasSearched, setHasSearched] = useState(false);
  const [lastQuery, setLastQuery] = useState("");

  // 26-Jul-2026 fix: pipelineId started at null with nothing to ever set it,
  // but the <select> below has no empty placeholder option -- it visually
  // renders the first pipeline as selected while pipelineId stays null, so
  // canSearch (Boolean(pipelineId)) never passed and Search stayed disabled
  // even after typing a query. Auto-select the first pipeline once the list
  // loads, matching what the dropdown already visually shows.
  useEffect(() => {
    if (!pipelineId && pipelines.length > 0) {
      setPipelineId(pipelines[0].id);
    }
  }, [pipelines, pipelineId]);

  async function runSearch(query: string) {
    if (!pipelineId) return;
    setIsSearching(true);
    setSearchError(null);
    setLastQuery(query);
    try {
      const result = await apiClient.queryRetrieval({ pipeline_id: pipelineId, query });
      setChunks(result.retrieved_chunks);
      setStages(result.stages);
      setHasSearched(true);
    } catch (err) {
      setSearchError(err instanceof Error ? err : new Error("Search failed"));
    } finally {
      setIsSearching(false);
    }
  }

  // Right-panel "Knowledge Summary" -- same real stats() the Overview tab's
  // SummaryCards + KnowledgeHealthWidget used to render as two separate,
  // partly-overlapping card rows (direct product review's hero redesign:
  // "never duplicate content already shown below"). Both are removed from
  // the Overview tab body below; this is now their one home.
  // Real Indexed/Processing/Failed document breakdown (computeIndexHealth,
  // already backing the Health tab's IndexHealthCard below) replaces the
  // previous flat "Documents" total -- answers "is my knowledge base
  // healthy?" at a glance instead of just "how many documents exist"
  // (Redesign Phase 4, 07-Aug-2026).
  const heroMetrics: WorkspaceHeroMetric[] = docsLoading
    ? [{ label: "Documents", value: "—" }]
    : [
        { label: "Indexed", value: health.indexedDocuments },
        { label: "Processing", value: health.pendingDocuments },
        { label: "Failed", value: health.failedDocuments },
        { label: "Total Chunks", value: stats.totalChunks.toLocaleString() },
        { label: "Retrieval Readiness", value: `${Math.round(stats.retrievalReadiness * 100)}%` },
        { label: "Last Upload", value: relativeTime(stats.lastUploadedAt) },
      ];

  return (
    <div className="space-y-5">
      <WorkspaceHero
        category="Knowledge"
        title="Knowledge Base"
        description="Manage documents, search indexed knowledge, and monitor retrieval readiness."
        primaryCta={{ href: "/documents", label: "Upload Documents" }}
        chips={
          <>
            <button
              type="button"
              onClick={() => setTab("search")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800/90 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-stone-700/90"
            >
              <Search className="h-3 w-3" aria-hidden="true" />
              Search
            </button>
            <button
              type="button"
              onClick={() => setTab("collections")}
              className="inline-flex items-center gap-1.5 rounded-lg border border-stone-700 bg-stone-800/90 px-3 py-1.5 text-xs font-semibold text-white transition-colors hover:bg-stone-700/90"
            >
              <FolderOpen className="h-3 w-3" aria-hidden="true" />
              Collections
            </button>
          </>
        }
        snapshotTitle="Knowledge Summary"
        metrics={heroMetrics}
      />

      <Tabs
        tabs={[
          { key: "overview", label: "Overview", icon: LayoutDashboard },
          { key: "collections", label: "Collections", icon: FolderOpen, status: docsLoading ? undefined : `${collections.length}` },
          { key: "documents", label: "Indexed Documents", icon: FileText, status: docsLoading ? undefined : `${stats.indexedDocuments}` },
          { key: "search", label: "Semantic Search", icon: Search },
          { key: "metadata", label: "Metadata", icon: Tag },
          { key: "health", label: "Index Health", icon: HeartPulse, status: docsLoading ? undefined : health.status },
        ]}
        active={tab}
        onChange={setTab}
      />

      {tab === "overview" && (
        <div className="space-y-4">
          <p className="text-body text-text-3">
            Documents are grouped into collections and become searchable once indexed.
          </p>
        </div>
      )}

      {tab === "collections" && (
        <div className="space-y-4">
          <p className="text-xs text-text-3">
            Documents are grouped automatically based on their assigned categories, so you can
            browse your knowledge base by topic instead of one long document list. Select a row
            to see which documents belong to that group and how healthy their indexing is.
          </p>
          <CollectionsTable
            collections={collections}
            selected={selectedCollection}
            onSelect={setSelectedCollection}
            isLoading={docsLoading}
          />
        </div>
      )}

      {tab === "documents" && (
        <div className="space-y-4">
          <p className="text-xs text-text-3">
            Pick a document to confirm what happened to it after upload — its indexing status,
            page and chunk counts, and the embedding model used — separate from the Documents
            module, which manages the file itself (upload, delete, archive).
          </p>
          <DocumentPicker documents={collectionDetails} selected={selectedDetail} onSelect={setSelectedDetail} />
          <EmbeddingViewer detail={selectedDetail} />
        </div>
      )}

      {tab === "search" && (
        <section aria-labelledby="kb-search-heading" className="space-y-4">
          <h2 id="kb-search-heading" className="eyebrow">
            Semantic Search
          </h2>
          <p className="text-xs text-text-3">
            Ask a real question and see exactly what your pipeline retrieves for it — the actual
            4-stage retrieval pipeline runs live, so this validates that the vector index is
            actually working, not just that documents finished uploading.
          </p>
          <SemanticSearch
            pipelines={pipelines}
            pipelineId={pipelineId}
            onPipelineChange={setPipelineId}
            onSearch={runSearch}
            isSearching={isSearching}
          />
          {hasSearched && !isSearching && !searchError && <RetrievalPipeline stages={stages} />}
          <ChunkResultList
            chunks={chunks}
            isLoading={isSearching}
            error={searchError}
            hasSearched={hasSearched}
            onRetry={() => runSearch(lastQuery)}
            documentsSearched={details.filter((d) => d.project_id === pipelineId && d.status === "indexed").length}
            chunksSearched={details
              .filter((d) => d.project_id === pipelineId && d.status === "indexed")
              .reduce((sum, d) => sum + (d.chunk_count ?? 0), 0)}
            query={lastQuery}
            onViewMetadata={(documentId) => {
              const detail = details.find((d) => d.id === documentId);
              if (detail) setSelectedDetail(detail);
              setTab("metadata");
            }}
          />
          <AiSummaryPanel
            pipelineId={pipelineId}
            query={lastQuery}
            hasSearched={hasSearched}
            hasResults={chunks.length > 0}
          />
        </section>
      )}

      {tab === "metadata" && (
        <div className="space-y-4">
          <p className="text-xs text-text-3">
            Inspect document properties, indexing status, and processing metadata for a specific
            document — upload details, chunk/embedding progress, file size, and PII redaction
            counts. Read-only; nothing here can be edited.
          </p>
          <DocumentPicker documents={collectionDetails} selected={selectedDetail} onSelect={setSelectedDetail} />
          <MetadataInspector detail={selectedDetail} />
        </div>
      )}

      {tab === "health" && (
        <div className="space-y-4">
          <p className="text-xs text-text-3">
            Monitor the health of your knowledge base — indexing status, storage usage, and
            document processing. If a document fails, this is where you&apos;ll see it and what to
            do next.
          </p>
          <IndexHealthCard health={health} />
          <FailedDocumentsPanel documents={documents} onRetried={loadDocuments} />
          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <StorageAnalytics
              storageBytes={stats.storageBytes}
              documentCount={stats.totalDocuments}
              chunkCount={stats.totalChunks}
              distribution={distribution}
            />
            <NotYetAvailableCard
              title="Chunking"
              icon={Layers}
              reason="chunk-strategy distribution isn't captured at ingestion time yet"
            />
            <NotYetAvailableCard
              title="Embeddings"
              icon={Sparkles}
              reason="per-document embedding cost/time analytics aren't rolled up yet — see the Documents tab for per-document embedding status"
            />
          </div>
        </div>
      )}
    </div>
  );
}

/** Shared document-chip picker — used by both the Documents and Metadata tabs
 * so selecting a document in one persists (same `selectedDetail` state) when
 * switching to the other. */
function DocumentPicker({
  documents,
  selected,
  onSelect,
}: {
  documents: DocumentDetail[];
  selected: DocumentDetail | null;
  onSelect: (detail: DocumentDetail) => void;
}) {
  if (documents.length === 0) return null;
  return (
    <div className="flex flex-wrap gap-2">
      {documents.map((d) => (
        <button
          key={d.id}
          type="button"
          onClick={() => onSelect(d)}
          className={`inline-flex items-center gap-1.5 truncate rounded-lg border px-3 py-1.5 text-xs font-medium transition-colors ${
            selected?.id === d.id
              ? "border-accent bg-accent/5 text-accent"
              : "border-border bg-card text-text-3 hover:bg-accent/5"
          }`}
          title={d.file_name}
        >
          <FileText className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
          {d.file_name}
        </button>
      ))}
    </div>
  );
}
