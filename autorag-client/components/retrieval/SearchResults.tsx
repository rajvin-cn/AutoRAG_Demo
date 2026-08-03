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
 *
 * 03-Aug-2026: second review pass — confidence badges now use a 5-tier
 * color-coded scale instead of a single ambiguous "Related Match" label;
 * Details is split into Retrieval/Source/Advanced groups so raw URIs and
 * UUIDs don't sit next to user-facing fields; preview clamps to 3 lines
 * with a "Show more" toggle instead of always showing the full
 * server-truncated (240-char) text; the retrieval method (real
 * retrieval_strategy from the API, currently always Hybrid RRF in this
 * system) gets its own badge next to the chunking strategy pill. No
 * fabricated data: everything shown traces to a real RetrievedChunk/
 * RetrievalResult field.
 */

import { useState } from 'react';
import { FileText, Copy, ChevronDown, ChevronUp, Check, BookOpen } from 'lucide-react';
import type { RetrievedChunk } from '@/types';

const STRATEGY_LABELS: Record<string, string> = {
  hybrid_rrf: 'Hybrid Search (RRF)',
  dense: 'Dense Search',
  bm25: 'Keyword Search (BM25)',
};

interface SearchResultsProps {
  chunks: RetrievedChunk[];
  rawQuery?: string;
  /** Real RetrievalResult.retrieval_strategy — always "hybrid_rrf" in this
   * system today, but read from the API response rather than hardcoded so
   * this stays correct if a second strategy is ever added. */
  retrievalStrategy?: string;
}

export function SearchResults({ chunks, rawQuery, retrievalStrategy }: SearchResultsProps) {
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

  const strategyLabel = retrievalStrategy ? STRATEGY_LABELS[retrievalStrategy] ?? retrievalStrategy : null;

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
          Found <span className="font-semibold text-foreground">{chunks.length}</span> relevant chunk{chunks.length === 1 ? '' : 's'}
          {strategyLabel && <> — sorted by rerank score, using {strategyLabel}.</>}
        </p>
      </div>

      {/* Chunks List */}
      <div className="space-y-3">
        {chunks.map((chunk, index) => (
          <ChunkCard key={chunk.chunk_id} chunk={chunk} rank={index + 1} rawQuery={rawQuery} />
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

function chunkStrategyLabel(strategy: string | null): string {
  if (!strategy) return 'Unknown strategy';
  return strategy.charAt(0).toUpperCase() + strategy.slice(1);
}

/**
 * Rank -> a qualitative match label with a matching color, based on POSITION
 * in the returned result set, not the raw score's absolute (or even
 * relative) magnitude.
 *
 * 03-Aug-2026 (real-data correction, two iterations): originally used fixed
 * absolute thresholds (>=0.9 Excellent, >=0.75 Strong, ...). Live-tested
 * against a real query ("Summarize the risk factors") and found Cohere's
 * actual rerank_score for the single best-matching chunk in the pool was
 * 0.0057 -- every result landed in the bottom "Poor Match" bucket regardless
 * of true relevance, since Cohere's rerank score is a relative ranking
 * signal, not a calibrated 0-1 confidence probability. A relative-to-top-
 * score version was tried next, but the same real data shows Cohere scores
 * can decay 10-100x between consecutive ranks (0.0057 -> 0.00014 -> ...),
 * so even a relative fraction still reads as a confidence claim the score
 * doesn't actually support. Settled on pure rank position instead: these
 * labels describe "how this result ranked among what was returned," never
 * "how confident the model is" -- the raw score itself (renamed "Relative
 * Rerank Score" below, with a tooltip) is what stays available for anyone
 * who wants the underlying number. */
function matchMeta(rank: number): { label: string; dot: string; text: string; bg: string; border: string } {
  if (rank === 1) return { label: 'Best Match', dot: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-500/10', border: 'border-emerald-500/40' };
  if (rank === 2) return { label: 'Strong Match', dot: 'bg-emerald-500', text: 'text-emerald-600', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' };
  if (rank === 3) return { label: 'Relevant Match', dot: 'bg-amber-500', text: 'text-amber-600', bg: 'bg-amber-500/10', border: 'border-amber-500/40' };
  if (rank === 4) return { label: 'Related Match', dot: 'bg-amber-500', text: 'text-amber-600', bg: 'bg-amber-500/10', border: 'border-amber-500/30' };
  return { label: 'Additional Match', dot: 'bg-text-3', text: 'text-text-3', bg: 'bg-accent/5', border: 'border-border' };
}

/** Wraps any raw_query word (3+ chars, to skip "a"/"the"/etc.) found in the
 * preview in <mark> — a real substring match against the actual query, not
 * a fabricated "relevance" signal. Case-insensitive, HTML-safe (React
 * escapes text nodes automatically since we build an array of nodes, never
 * dangerouslySetInnerHTML). */
/** Real Cohere/RRF scores here can be as small as 0.0000031 for a genuinely
 * valid result -- a fixed toFixed(3) would print "0.000", indistinguishable
 * from an actual zero. toPrecision keeps enough significant figures for
 * small values while staying compact for larger ones. */
function formatScore(score: number): string {
  if (score === 0) return '0';
  return Number(score.toPrecision(3)).toString();
}

/** Query words (3+ chars, to skip "a"/"the"/etc.), regex-escaped, shared by
 * both highlightQueryTerms (visual highlight) and matchedTermsIn (the
 * "Matched terms" summary line) so both stay in sync on exactly the same
 * definition of "matched" -- a real literal substring match against
 * raw_query, never an inferred/synonym-expanded term. Deliberately does NOT
 * try to highlight domain-relevant words the query didn't actually contain
 * (e.g. "EBITDA" for a query that only said "financial metrics") -- that
 * would require a synonym/relevance model this codebase doesn't have, and
 * guessing would be exactly the kind of fabricated relevance signal this
 * component's docstring already commits to avoiding. */
function escapedQueryTerms(rawQuery: string | undefined): string[] {
  if (!rawQuery) return [];
  return Array.from(new Set(rawQuery.split(/\s+/).filter((w) => w.length >= 3))).map((w) =>
    w.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'),
  );
}

function highlightQueryTerms(text: string, rawQuery: string | undefined): React.ReactNode {
  const terms = escapedQueryTerms(rawQuery);
  if (terms.length === 0) return text;
  const pattern = new RegExp(`(${terms.join('|')})`, 'gi');
  const parts = text.split(pattern);
  return parts.map((part, i) =>
    pattern.test(part) && terms.some((t) => new RegExp(`^${t}$`, 'i').test(part)) ? (
      <mark key={i} className="rounded bg-amber-200/60 px-0.5 text-foreground dark:bg-amber-400/25">
        {part}
      </mark>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/** Real query words that actually appear in this chunk's preview text --
 * the same matches highlightQueryTerms marks inline, surfaced as a short
 * "Matched terms" line so a reader can see at a glance why this chunk was
 * retrieved, without reading the whole preview first. */
function matchedTermsIn(text: string, rawQuery: string | undefined): string[] {
  const terms = escapedQueryTerms(rawQuery);
  const found = terms.filter((t) => new RegExp(t, 'i').test(text));
  // Report the term as it actually appears in the source text (real casing),
  // not the query's casing.
  return found.map((t) => {
    const match = new RegExp(t, 'i').exec(text);
    return match ? match[0] : t;
  });
}

function ChunkCard({
  chunk,
  rank,
  rawQuery,
}: {
  chunk: RetrievedChunk;
  rank: number;
  rawQuery?: string;
}) {
  const [copied, setCopied] = useState(false);
  const [detailsOpen, setDetailsOpen] = useState(false);
  const [previewExpanded, setPreviewExpanded] = useState(false);
  const [uriCopied, setUriCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(chunk.preview);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleCopyUri = () => {
    navigator.clipboard.writeText(chunk.source_uri);
    setUriCopied(true);
    setTimeout(() => setUriCopied(false), 2000);
  };

  const match = matchMeta(rank);
  const isLongPreview = chunk.preview.length > 220;
  const matchedTerms = matchedTermsIn(chunk.preview, rawQuery);

  return (
    <div
      className={`bg-accent/5 border-2 ${match.border} rounded-xl p-4 transition-all motion-safe:hover:border-amber-400`}
    >
      {/* Header — document name, page, and a qualitative match label lead;
          no UUIDs or raw scores in the primary view. Match badge + chunking
          strategy pill sit together here (moved up from a separate row
          below) so all "how this result was found" metadata reads as one
          group. */}
      <div className="flex items-start justify-between mb-3 gap-2">
        <div className="flex items-center gap-3 flex-1 min-w-0">
          <div className="w-8 h-8 bg-ws-2 rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-accent">#{rank}</span>
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-text-3 flex-shrink-0" />
              <p className="text-sm font-semibold capitalize text-foreground truncate">
                {sourceName(chunk.source_uri)}
              </p>
              {chunk.page_number != null && (
                <span className="shrink-0 inline-flex items-center gap-1 rounded-full bg-accent/5 px-2 py-0.5 text-[11px] text-text-3">
                  <BookOpen className="h-2.5 w-2.5" aria-hidden="true" />
                  Page {chunk.page_number}
                </span>
              )}
            </div>
          </div>
        </div>

        <div className="flex shrink-0 items-center gap-1.5">
          <span
            className={`inline-flex items-center gap-1.5 rounded-full border ${match.border} ${match.bg} px-2.5 py-1 text-xs font-semibold ${match.text}`}
            title="Reflects this result's rank among what was returned for this query, not an absolute confidence score."
          >
            <span className={`h-1.5 w-1.5 rounded-full ${match.dot}`} />
            {match.label}
          </span>
          {chunk.chunk_strategy && (
            <span className="rounded-full bg-ws-2 px-2.5 py-1 text-xs font-medium text-accent">
              {chunkStrategyLabel(chunk.chunk_strategy)}
            </span>
          )}
        </div>
      </div>

      {/* Matched terms — the exact, real query words found in this chunk's
          text (same substring matches highlightQueryTerms marks below), so
          a reader can see why this chunk was retrieved before reading the
          whole preview. Never inferred/synonym terms -- if raw_query said
          "financial metrics" and the chunk never says either word, nothing
          shows here, even if a human would call the content financial. */}
      {matchedTerms.length > 0 && (
        <p className="mb-1.5 text-[11px] font-medium text-text-3">
          Matched terms: {matchedTerms.map((t, i) => (
            <span key={t + i}>
              {i > 0 && ' • '}
              <span className="font-semibold text-foreground">{t}</span>
            </span>
          ))}
        </p>
      )}

      {/* Chunk preview — server-truncated (240 chars), never the full
          persisted chunk text (audit-safety discipline extended here).
          Clamped to 3 lines by default with a "Show more" toggle for
          readability, since the raw text can still run to 240 chars of
          unbroken prose. Query terms are highlighted via real substring
          matching against raw_query, not a fabricated relevance signal.
          Full card width -- a max-width cap was tried here and reverted:
          shrinking the text column made the card's empty space worse, not
          better, since nothing else fills the freed-up side.

          whitespace-pre-line: the persisted preview genuinely contains real
          "\n" line breaks from PDF text extraction (confirmed via a live
          API response -- e.g. "...Mitigation\nTechnology Obsolescence\n
          Risk that competitor..."), which a plain <p> was silently
          collapsing into one run-on line. This renders real, already-
          present structure -- it does not attempt to reconstruct tables or
          headings that aren't explicitly present in the data (no such
          metadata exists on RetrievedChunk/RetrieveResponse today), since
          guessing at column/row structure would risk misrepresenting the
          source document. */}
      <div className="mb-3">
        <p className={`whitespace-pre-line text-sm text-foreground leading-relaxed ${previewExpanded ? '' : 'line-clamp-3'}`}>
          {highlightQueryTerms(chunk.preview, rawQuery)}
          {chunk.preview.length >= 240 && '…'}
        </p>
        {isLongPreview && (
          <button
            onClick={() => setPreviewExpanded((v) => !v)}
            className="mt-1 flex items-center gap-1 text-xs font-semibold text-accent hover:underline"
          >
            {previewExpanded ? (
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
        <div className="mt-3 space-y-3 rounded-lg border border-border bg-accent/5 p-3 text-xs">
          {/* Retrieval — the numbers a RAG engineer actually cares about.
              Retrieval Score is deliberately NOT relabeled "Vector
              Similarity" -- it's a pre-rerank RRF fusion score (dense +
              BM25 combined), per RetrievedChunk's own doc comment in
              types/index.ts, so calling it "vector similarity" would be
              wrong for this system.

              "Relative Rerank Score" (not just "Rerank Score") + the
              tooltip below -- real Cohere data showed scores as low as
              0.0000031 for a genuinely valid top-5 result, so this must not
              read as an absolute confidence value (see matchMeta's comment
              above for the full finding). Formatted with enough precision
              (6 sig-figs via toPrecision, not a fixed toFixed(3)) that a
              score this small doesn't display as a misleading "0.000". */}
          <div>
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-text-3">Retrieval</p>
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {chunk.rerank_score !== null && (
                <div>
                  <dt className="text-text-3" title="Scores are relative within this query's result set and should not be interpreted as an absolute confidence value.">
                    Relative Rerank Score ⓘ
                  </dt>
                  <dd className="font-mono font-bold text-emerald-600">{formatScore(chunk.rerank_score)}</dd>
                </div>
              )}
              {chunk.retrieval_score !== null && (
                <div>
                  <dt className="text-text-3" title="Pre-rerank hybrid RRF fusion score (dense + keyword search combined) — not a standalone vector-similarity number.">
                    Retrieval Score (Hybrid RRF) ⓘ
                  </dt>
                  <dd className="font-mono text-text-3">{formatScore(chunk.retrieval_score)}</dd>
                </div>
              )}
              {chunk.rerank_provider && chunk.rerank_provider !== 'none' && (
                <div>
                  <dt className="text-text-3">Reranked By</dt>
                  <dd className="capitalize text-foreground">{chunk.rerank_provider}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Source — clean, user-facing document identity. The full
              Supabase Storage URL is not useful to most readers, so it
              moves to Advanced below instead of sitting here. */}
          <div className="border-t border-border pt-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-text-3">Source</p>
            <dl className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <div>
                <dt className="text-text-3">Document</dt>
                <dd className="capitalize text-foreground">{sourceName(chunk.source_uri)}</dd>
              </div>
              {chunk.page_number != null && (
                <div>
                  <dt className="text-text-3">Page</dt>
                  <dd className="text-foreground">{chunk.page_number}</dd>
                </div>
              )}
            </dl>
          </div>

          {/* Advanced — raw identifiers, muted and monospace, for anyone
              debugging rather than reading results. */}
          <div className="border-t border-border pt-3">
            <p className="mb-1.5 text-[10px] font-semibold uppercase tracking-wide text-text-3">Advanced</p>
            <dl className="grid grid-cols-1 gap-2">
              <div>
                <dt className="text-text-3">Chunk ID</dt>
                <dd className="font-mono text-text-3 break-all">{chunk.chunk_id}</dd>
              </div>
              {chunk.document_id && (
                <div>
                  <dt className="text-text-3">Document ID</dt>
                  <dd className="font-mono text-text-3 break-all">{chunk.document_id}</dd>
                </div>
              )}
              <div>
                <dt className="text-text-3">Storage URI</dt>
                <dd className="flex items-center gap-2">
                  <span className="font-mono text-text-3 break-all">{chunk.source_uri}</span>
                  <button
                    onClick={handleCopyUri}
                    className="shrink-0 rounded p-1 text-text-3 hover:text-foreground"
                    title="Copy storage URI"
                  >
                    {uriCopied ? <Check className="h-3.5 w-3.5 text-emerald-500" /> : <Copy className="h-3.5 w-3.5" />}
                  </button>
                </dd>
              </div>
            </dl>
          </div>
        </div>
      )}
    </div>
  );
}
