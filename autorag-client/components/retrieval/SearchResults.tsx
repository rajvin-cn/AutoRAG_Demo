'use client';

/**
 * SearchResults — Retrieved chunks with similarity scores
 * Chapter 22.10: Retrieved Documents
 * Displays: Chunk ID, similarity score, source, metadata, preview
 */

import { useState } from 'react';
import { FileText, Copy, ChevronDown, ChevronUp, ExternalLink } from 'lucide-react';
import type { RetrievedChunk } from '@/types';

interface SearchResultsProps {
  chunks: RetrievedChunk[];
  originalQuery?: string;
  rewrittenQuery?: string;
}

export function SearchResults({ chunks, originalQuery, rewrittenQuery }: SearchResultsProps) {
  if (!chunks || chunks.length === 0) {
    return (
      <div className="bg-white border border-gray-200 rounded-2xl p-8 text-center">
        <div className="max-w-md mx-auto">
          <div className="w-16 h-16 bg-[#1E293B] rounded-full flex items-center justify-center mx-auto mb-4">
            <FileText className="w-8 h-8 text-[#64748B]" />
          </div>
          <h3 className="text-lg font-semibold text-gray-900 mb-2">No Results Found</h3>
          <p className="text-[#94A3B8] text-sm">
            No chunks were retrieved for this query. Try adjusting your search terms or pipeline configuration.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white border border-gray-200 rounded-2xl p-6">
      <div className="mb-6">
        <h2 className="text-xl font-semibold text-gray-900 mb-4">Retrieved Chunks</h2>

        {/* Query Comparison */}
        {originalQuery && rewrittenQuery && originalQuery !== rewrittenQuery && (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mb-4">
            <div className="bg-gray-50 border border-gray-200 rounded-lg p-3">
              <p className="text-xs text-[#64748B] mb-1">Original Query</p>
              <p className="text-sm text-[#94A3B8]">{originalQuery}</p>
            </div>
            <div className="bg-gray-50 border border-purple-400 rounded-lg p-3">
              <p className="text-xs text-[#7C3AED] mb-1">Rewritten Query</p>
              <p className="text-sm text-gray-900">{rewrittenQuery}</p>
            </div>
          </div>
        )}

        {/* Results Count */}
        <p className="text-sm text-[#94A3B8]">
          Found <span className="font-semibold text-gray-900">{chunks.length}</span> relevant chunks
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

function ChunkCard({ chunk, rank }: { chunk: RetrievedChunk; rank: number }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(chunk.text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const getSimilarityColor = (score: number) => {
    if (score >= 0.85) return 'bg-[#10B981] text-gray-900';
    if (score >= 0.70) return 'bg-[#F59E0B] text-gray-900';
    return 'bg-[#EF4444] text-gray-900';
  };

  const getSimilarityBorderColor = (score: number) => {
    if (score >= 0.85) return 'border-[#10B981]';
    if (score >= 0.70) return 'border-[#F59E0B]';
    return 'border-[#EF4444]';
  };

  return (
    <div
      className={`bg-gray-50 border-2 ${getSimilarityBorderColor(chunk.similarity_score)} rounded-xl p-4 transition-all motion-safe:hover:border-blue-400`}
    >
      {/* Header */}
      <div className="flex items-start justify-between mb-3">
        <div className="flex items-center gap-3 flex-1">
          {/* Rank Badge */}
          <div className="w-8 h-8 bg-[#1E293B] rounded-lg flex items-center justify-center flex-shrink-0">
            <span className="text-sm font-bold text-[#7C3AED]">#{rank}</span>
          </div>

          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4 text-[#64748B] flex-shrink-0" />
              <p className="text-sm font-mono text-[#94A3B8] truncate">{chunk.chunk_id}</p>
            </div>
            <p className="text-xs text-[#64748B]">
              {chunk.source_uri}
              {chunk.page_number && ` • Page ${chunk.page_number}`}
            </p>
          </div>
        </div>

        {/* Similarity Score Badge */}
        <div
          className={`${getSimilarityColor(chunk.similarity_score)} px-3 py-1.5 rounded-lg font-mono text-sm font-bold`}
        >
          {chunk.similarity_score.toFixed(3)}
        </div>
      </div>

      {/* Chunk Text Preview */}
      <div className="mb-3">
        <p className={`text-sm text-gray-900 leading-relaxed ${!isExpanded && 'line-clamp-3'}`}>
          {chunk.text}
        </p>
      </div>

      {/* Metadata Pills */}
      <div className="flex flex-wrap items-center gap-2 mb-3">
        <span className="px-2.5 py-1 bg-[#1E293B] text-[#7C3AED] text-xs rounded-md font-medium">
          {chunk.chunk_strategy}
        </span>
        {Object.entries(chunk.metadata).map(([key, value]) => (
          <span
            key={key}
            className="px-2.5 py-1 bg-[#1E293B] text-[#94A3B8] text-xs rounded-md"
          >
            {key}: {String(value)}
          </span>
        ))}
      </div>

      {/* Action Buttons */}
      <div className="flex items-center gap-2 pt-2 border-t border-gray-200">
        <button
          onClick={() => setIsExpanded(!isExpanded)}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#94A3B8] hover:text-gray-900 transition-colors"
        >
          {isExpanded ? (
            <>
              <ChevronUp className="w-3.5 h-3.5" />
              Collapse
            </>
          ) : (
            <>
              <ChevronDown className="w-3.5 h-3.5" />
              Expand
            </>
          )}
        </button>

        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#94A3B8] hover:text-gray-900 transition-colors"
        >
          <Copy className="w-3.5 h-3.5" />
          {copied ? 'Copied!' : 'Copy'}
        </button>

        <button className="flex items-center gap-1.5 px-3 py-1.5 text-xs text-[#94A3B8] hover:text-gray-900 transition-colors">
          <ExternalLink className="w-3.5 h-3.5" />
          View Source
        </button>
      </div>
    </div>
  );
}
