"use client";

import { useState } from "react";
import { FileText, Copy, ChevronDown, ChevronUp } from "lucide-react";

import { scoreColorClasses, formatScore } from "@/lib/score";
import type { RetrievedChunk } from "@/types";

const PREVIEW_LENGTH = 200;

interface ChunkCardProps {
  chunk: RetrievedChunk;
  rank: number;
}

export function ChunkCard({ chunk, rank }: ChunkCardProps) {
  const [expanded, setExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(chunk.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  const hasMore = chunk.text.length > PREVIEW_LENGTH;
  const displayContent = expanded ? chunk.text : chunk.text.slice(0, PREVIEW_LENGTH);

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg-card">
      <div className="flex items-start gap-3 p-4">
        {/* Rank badge */}
        <span
          className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-bg-main text-[10px] font-bold text-slate-400"
          aria-label={`Chunk rank ${rank}`}
        >
          {rank}
        </span>

        <div className="min-w-0 flex-1">
          {/* Metadata row */}
          <div className="mb-2 flex flex-wrap items-center gap-2">
            <FileText className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
            <span
              className="max-w-[280px] truncate font-mono text-xs text-sky-300"
              title={chunk.source_uri}
            >
              {chunk.source_uri}
            </span>
            {chunk.page_number !== undefined && (
              <span className="text-[10px] text-slate-500">p.{chunk.page_number}</span>
            )}
            <span className="ml-auto shrink-0 rounded bg-bg-main px-1.5 py-0.5 text-[10px] font-medium text-slate-400">
              {chunk.chunk_strategy}
            </span>
          </div>

          {/* Content preview */}
          <p className="text-sm leading-relaxed text-slate-300">
            {displayContent}
            {!expanded && hasMore && "…"}
          </p>

          {hasMore && (
            <button
              type="button"
              onClick={() => setExpanded((e) => !e)}
              className="mt-2 flex items-center gap-1 text-xs text-accent-light hover:text-white motion-safe:transition-colors"
            >
              {expanded ? (
                <>
                  <ChevronUp className="h-3 w-3" aria-hidden="true" />
                  Show less
                </>
              ) : (
                <>
                  <ChevronDown className="h-3 w-3" aria-hidden="true" />
                  Show more
                </>
              )}
            </button>
          )}
        </div>

        {/* Score + copy */}
        <div className="flex shrink-0 flex-col items-end gap-2">
          <span
            className={`rounded px-2 py-0.5 text-sm font-semibold tabular-nums ${scoreColorClasses(chunk.similarity_score)}`}
          >
            {formatScore(chunk.similarity_score)}
          </span>
          <button
            type="button"
            onClick={handleCopy}
            aria-label={copied ? "Copied!" : "Copy chunk content"}
            className="text-slate-500 hover:text-slate-200 motion-safe:transition-colors"
          >
            <Copy className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>
    </div>
  );
}
