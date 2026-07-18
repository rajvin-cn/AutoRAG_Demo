"use client";

/**
 * Chunk Explorer / Search Results — Chapter 32.10. Renders the real RetrievedChunk[]
 * returned by semantic search: similarity score, source document, page, and a text
 * preview. (A browse-all-chunks view is not possible — no "list chunks" endpoint;
 * chunks are only observable as retrieval results.)
 */

import { FileText } from "lucide-react";

import { Card } from "@/components/ui/card";
import type { RetrievedChunk } from "@/types";

interface ChunkResultListProps {
  chunks: RetrievedChunk[];
  isLoading: boolean;
  error: Error | null;
  hasSearched: boolean;
  onRetry: () => void;
}

/** Score → colour: >=0.75 strong, >=0.5 moderate, else weak. */
function scoreColor(score: number): string {
  if (score >= 0.75) return "text-green-400";
  if (score >= 0.5) return "text-amber-400";
  return "text-slate-400";
}

function sourceName(uri: string): string {
  const parts = uri.split(/[/\\]/);
  return parts[parts.length - 1] || uri;
}

export function ChunkResultList({ chunks, isLoading, error, hasSearched, onRetry }: ChunkResultListProps) {
  if (isLoading) {
    return (
      <div className="space-y-3" aria-label="Searching knowledge base">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i} className="h-24 animate-pulse bg-white/[0.03]" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card className="p-6" role="alert">
        <p className="text-sm text-red-600">Search failed: {error.message}</p>
        <button
          type="button"
          onClick={onRetry}
          className="mt-3 rounded-md bg-white/[0.03] px-3 py-1 text-xs font-medium text-slate-200 hover:bg-gray-200"
        >
          Retry
        </button>
      </Card>
    );
  }

  if (!hasSearched) {
    return (
      <Card className="p-8 text-center text-sm text-slate-400">
        Run a semantic search to explore matching knowledge chunks.
      </Card>
    );
  }

  if (chunks.length === 0) {
    return (
      <Card className="p-8 text-center text-sm text-slate-400">
        No chunks matched this query.
      </Card>
    );
  }

  return (
    <ul className="space-y-3">
      {chunks.map((chunk) => (
        <li key={chunk.chunk_id}>
          <Card className="p-4">
            <div className="mb-2 flex items-center justify-between gap-3">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                <FileText className="h-3.5 w-3.5" aria-hidden="true" />
                <span className="truncate">{sourceName(chunk.source_uri)}</span>
                {chunk.page_number !== undefined && (
                  <span className="text-gray-300">· p.{chunk.page_number}</span>
                )}
              </span>
              {(chunk.rerank_score ?? chunk.retrieval_score) !== null && (
                <span
                  className={`shrink-0 font-mono text-xs font-semibold ${scoreColor(
                    (chunk.rerank_score ?? chunk.retrieval_score) as number,
                  )}`}
                >
                  {(chunk.rerank_score ?? chunk.retrieval_score)?.toFixed(3)}
                </span>
              )}
            </div>
            <p className="line-clamp-3 text-sm text-slate-300">{chunk.preview}</p>
            <p className="mt-2 text-[11px] uppercase tracking-wide text-gray-300">
              {chunk.chunk_strategy}
            </p>
          </Card>
        </li>
      ))}
    </ul>
  );
}
