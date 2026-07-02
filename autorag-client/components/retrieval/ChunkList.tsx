"use client";

import { FileSearch } from "lucide-react";

import { ChunkCard } from "@/components/retrieval/ChunkCard";
import type { RetrievedChunk } from "@/types";

interface ChunkListProps {
  chunks: RetrievedChunk[];
  isLoading?: boolean;
}

export function ChunkList({ chunks, isLoading = false }: ChunkListProps) {
  if (isLoading) {
    return (
      <div
        className="space-y-3"
        aria-busy="true"
        aria-label="Loading retrieved chunks"
      >
        {Array.from({ length: 3 }).map((_, i) => (
          <div
            key={i}
            className="h-24 animate-pulse rounded-xl border border-line bg-bg-card"
          />
        ))}
      </div>
    );
  }

  if (chunks.length === 0) {
    return (
      <div className="rounded-xl border border-dashed border-line bg-bg-card p-10 text-center">
        <FileSearch className="mx-auto mb-3 h-8 w-8 text-slate-600" aria-hidden="true" />
        <p className="text-sm font-medium text-slate-400">No chunks retrieved</p>
        <p className="mt-1 text-xs text-slate-500">
          Enter a query above and click <span className="text-accent-light">Run</span> to see results.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {chunks.map((chunk, i) => (
        <ChunkCard key={chunk.chunk_id} chunk={chunk} rank={i + 1} />
      ))}
    </div>
  );
}
