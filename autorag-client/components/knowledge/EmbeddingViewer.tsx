"use client";

/**
 * Embedding Viewer — Chapter 32.12. Provider/model/dimensions come from the FROZEN
 * platform contract (CLAUDE.md: Gemini Embedding 2, 768 dims), not a fabricated
 * per-document value. Per-document embedding_status is real (DocumentDetail).
 * Vector visualization / clustering are marked "future" in the spec — not built.
 *
 * 01-Aug-2026: added a "Document Summary" card above the embedding-model card
 * per direct review — the Documents tab's own description promises document
 * inspection, but previously only showed global embedding-model configuration
 * with no information about the selected document itself. Also added an honest
 * "not available in this release" state for a per-chunk preview table, since no
 * "list chunks for a document" endpoint exists (chunks are only observable as
 * retrieval results, per ChunkResultList.tsx's own note) — never fabricate rows.
 */

import { FileText } from "lucide-react";
import { Card } from "@/components/ui/card";
import type { DocumentDetail } from "@/types";

interface EmbeddingViewerProps {
  detail: DocumentDetail | null;
}

/** Frozen contract values — embedding dimensions locked at 768 (CLAUDE.md §11). */
const EMBEDDING_MODEL = {
  provider: "Google",
  model: "Gemini Embedding 2",
  dimensions: 768,
} as const;

const STATUS_TEXT: Record<DocumentDetail["embedding_status"], string> = {
  complete: "text-green-400",
  processing: "text-amber-400",
  pending: "text-text-3",
  failed: "text-red-500",
};

export function EmbeddingViewer({ detail }: EmbeddingViewerProps) {
  return (
    <div className="space-y-4">
      <Card className="p-5">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Selected Document</h3>
        {!detail ? (
          <p className="text-sm text-text-3">Select a document above to see what happened to it after upload.</p>
        ) : (
          <dl className="space-y-2.5">
            <div className="flex items-center justify-between gap-3">
              <dt className="text-xs text-text-3">Document</dt>
              <dd className="flex min-w-0 items-center gap-1.5 truncate text-sm font-medium text-foreground" title={detail.file_name}>
                <FileText className="h-3.5 w-3.5 shrink-0 text-text-3" aria-hidden="true" />
                <span className="truncate">{detail.file_name}</span>
              </dd>
            </div>
            <Row label="Index Status" value={detail.status} capitalize />
            <Row label="Pages" value={detail.page_count !== null ? detail.page_count.toLocaleString() : "—"} />
            <Row label="Chunks" value={`${detail.chunk_count}`} />
            <Row label="Embeddings" value={`${detail.indexed_chunks} / ${detail.chunk_count} indexed`} />
          </dl>
        )}
      </Card>

      <Card className="p-5">
        <h3 className="mb-4 text-sm font-semibold text-foreground">Embedding Information</h3>
        <dl className="space-y-2.5">
          <Row label="Provider" value={EMBEDDING_MODEL.provider} />
          <Row label="Model" value={EMBEDDING_MODEL.model} />
          <Row label="Dimensions" value={String(EMBEDDING_MODEL.dimensions)} />
          <div className="flex items-center justify-between">
            <dt className="text-xs text-text-3">Embedding Status</dt>
            <dd
              className={`font-mono text-sm capitalize ${
                detail ? STATUS_TEXT[detail.embedding_status] : "text-gray-300"
              }`}
            >
              {detail ? detail.embedding_status : "—"}
            </dd>
          </div>
        </dl>
      </Card>

      <Card className="p-5">
        <h3 className="mb-2 text-sm font-semibold text-foreground">Chunk Preview</h3>
        <p className="rounded-lg border border-dashed border-border bg-accent/5 px-3 py-4 text-center text-xs text-text-3">
          Planned for a future release — there&apos;s no endpoint to list a document&apos;s chunks
          directly today; chunks are only observable as Semantic Search results.
        </p>
      </Card>
    </div>
  );
}

function Row({ label, value, capitalize }: { label: string; value: string; capitalize?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className="text-xs text-text-3">{label}</dt>
      <dd className={`font-mono text-sm text-foreground ${capitalize ? "capitalize" : ""}`}>{value}</dd>
    </div>
  );
}
