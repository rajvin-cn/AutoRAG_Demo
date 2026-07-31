'use client';

/**
 * SearchResults — real retrieved chunks from POST /api/v1/retrieve.
 *
 * 01-Aug-2026: card redesign per direct review — the previous version led
 * with chunk_id (a UUID) and a raw score number, which is developer-centric
 * and meaningless to a non-RAG-engineer. Now leads with the document name,
 * page, a qualitative match label, and the preview; chunk_id/source URI/raw
 * scores/provider move into a collapsible "Details" section per card so the
 * page still serves engineers without overwhelming a first-time viewer.
 */

import { useState } from 'react';
import { FileText, Copy, ChevronDown, ChevronUp } from 'lucide-react';
import type { RetrievedChunk } from '@/types';

interface SearchResultsProps {
  chunks: RetrievedChunk[];
  rawQuery?: string;
}

export function SearchResults({ chunks, rawQuery }: SearchResultsProps) {
  if (!chunks || chunks.length === 0) {
    return (
      <div className="bg-card border border-border rounded-2xl p-8 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 bg-ws-2 rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-text-3" />
          </div>
          <h3 className="text-lg font-semibold text-foreground mb-2">No Results Found</h3>
          <p className="text-text-3 text-sm">
            No chunks were retrieved for this query. Try adjusting your search terms or pipeline configuration.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-card border border-border rounded-2xl p-6">
      <div className="mb-6">
        <h2 className="text-card-heading text-foreground mb-4">Retrieved Chunks</h2>

        {/* Query lineage — rewrite is currently a pass-through (see QueryPanel
            tip), so raw/rewritten will always be equal until that's real;
            shown unconditionally so this stays honest about that. */}
        {rawQuery && (
          <div className="mb-4 rounded-lg border border-border bg-accent/5 p-3">
            <p className="mb-1 text-xs text-text-3">Query</p>
            <p className="text-sm text-foreground">{rawQuery}</p>
          </div>
        )}

        {/* Results Count */}
        <p className="text-sm text-text-3">
          Found <span className="font-semibold text-foreground">{chunks.length}</span> relevant chunks
        </p>
      </div>

      {/* Chunks List */}
      <div className="space-y-3">
        {chunks.map((chunk, index) => (
          <ChunkCard key={chunk.chunk_id} chunk={chunk} rank={index + 1} />
        ))}
      </div>
    </div>
  );
}

/** Clean a source path/URI down to a readable document name — same approach
 * used in Knowledge Base's chunk results, kept local since it's a small pure
 * function. */
function sourceName(uri: string): string {
  const parts = uri.split(/[/\\]/);
  const raw = parts[parts.length - 1] || uri;
  return raw.replace(/\.[a-zA-Z0-9]+$/, '').replace(/[_-]+/g, ' ');
}

function strategyLabel(strategy: string | null): string {
  if (!strategy) return 'Unknown strategy';
  return strategy.charAt(0).toUpperCase() + strategy.slice(1);
}

/** Score -> a qualitative match label instead of a bare number — consistent
 * with the same treatment applied to Knowledge Base's Semantic Search
 * results. */
function matchMeta(score: number): { label: string; color: string } {
  if (score >= 0.75) return { label: 'Strong Match', color: 'text-green-500 border-[#10B981]' };
  if (score >= 0.5) return { label: 'Related Match', color: 'text-amber-500 border-[#F59E0B]' };
  return { label: 'Closest Match', color: 'text-text-3 border-border' };
}

function ChunkCard({ chunk, rank }: { chunk: RetrievedChunk; rank: number }) {
  const [copied, setCopied] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(chunk.preview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const primaryScore = chunk.rerank_score ?? chunk.retrieval_score;
  const match = primaryScore !== null ? matchMeta(primaryScore) : null;

  return (
    <div
      className={`bg-accent/5 border-2 ${match ? match.color.split(' ')[1] : 'border-border'} rounded-xl p-4 transition-all motion-safe:hover:border-amber-400`}
    >
      {/* Header — document name, page, and a qualitative match label lead;
          no UUIDs or raw scores in the primary view. */}
      <div className="flex items-start justify-between mb-3 gap-2">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-8 h-8 bg-ws-2 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-accent">#{rank}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-text-3 flex-shrink-0" />
              <p className="text-sm font-medium capitalize text-foreground truncate">
                {sourceName(chunk.source_uri)}
              </p>
              {chunk.page_number != null && (
                <span className="shrink-0 rounded-full bg-accent/5 px-2 py-0.5 text-[11px] text-text-3">
                  Page {chunk.page_number}
                </span>
              )}
            </div>
          </div>
        </div>

        {match && (
          <span className={`shrink-0 text-xs font-semibold ${match.color.split(' ')[0]}`} title={`${(primaryScore! * 100).toFixed(0)}% relevance score`}>
            {match.label}
          </span>
        )}
      </div>

      {/* Chunk preview — server-truncated (240 chars), never the full
          persisted chunk text (audit-safety discipline extended here). */}
      <div className="mb-3">
        <p className="text-sm text-foreground leading-relaxed">
          {chunk.preview}
          {chunk.preview.length >= 240 && '…'}
        </p>
      </div>

      {/* Metadata Pills — only the strategy is shown up front; everything
          else developer-facing lives in Details below. */}
      <div className="flex flex-wrap items-center gap-2 mb-2">
        {chunk.chunk_strategy && (
          <span className="px-2.5 py-1 bg-ws-2 text-accent text-xs rounded-md font-medium">
            {strategyLabel(chunk.chunk_strategy)}
          </span>
        )}
      </div>

      {/* Actions + collapsible Details */}
      <div className="flex items-center justify-between gap-2 pt-2 border-t border-border">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-text-3 hover:text-foreground transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          {copied ? 'Copied!' : 'Copy preview'}
        </button>
        <button
          onClick={() => setDetailsOpen((v) => !v)}
          className="flex items-center gap-1 px-3 py-1.5 text-xs text-text-3 hover:text-foreground transition-colors"
        >
          Details
          {detailsOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
        </button>
      </div>

      {detailsOpen && (
        <dl className="mt-3 grid grid-cols-1 gap-2 rounded-lg border border-border bg-accent/5 p-3 text-xs sm:grid-cols-2">
          <div>
            <dt className="text-text-3">Chunk ID</dt>
            <dd className="font-mono text-foreground break-all">{chunk.chunk_id}</dd>
          </div>
          <div>
            <dt className="text-text-3">Source URI</dt>
            <dd className="font-mono text-foreground break-all">{chunk.source_uri}</dd>
          </div>
          {chunk.retrieval_score !== null && (
            <div>
              <dt className="text-text-3">Retrieval Score</dt>
              <dd className="font-mono text-foreground">{chunk.retrieval_score.toFixed(3)}</dd>
            </div>
          )}
          {chunk.rerank_score !== null && (
            <div>
              <dt className="text-text-3">Rerank Score</dt>
              <dd className="font-mono text-foreground">{chunk.rerank_score.toFixed(3)}</dd>
            </div>
          )}
          {chunk.rerank_provider && chunk.rerank_provider !== 'none' && (
            <div>
              <dt className="text-text-3">Reranked By</dt>
              <dd className="text-foreground">{chunk.rerank_provider}</dd>
            </div>
          )}
          {chunk.document_id && (
            <div>
              <dt className="text-text-3">Document ID</dt>
              <dd className="font-mono text-foreground break-all">{chunk.document_id}</dd>
            </div>
          )}
        </dl>
      )}
    </div>
  );
}
