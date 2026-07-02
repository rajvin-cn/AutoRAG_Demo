'use client';

/**
 * QueryPanel — Retrieval query input and execution
 * Chapter 22.8: Query Panel
 * Supports natural language query, saved queries, query history
 */

import { useState } from 'react';
import { Search, History, Loader2 } from 'lucide-react';
import type { RetrievalRequest } from '@/types';

interface QueryPanelProps {
  onExecute?: (request: RetrievalRequest) => void;
  isLoading?: boolean;
}

export function QueryPanel({ onExecute, isLoading = false }: QueryPanelProps) {
  const [query, setQuery] = useState('');
  const [selectedPipeline, setSelectedPipeline] = useState('');
  const [topK, setTopK] = useState(5);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!query.trim() || !selectedPipeline) {
      return;
    }

    const request: RetrievalRequest = {
      pipeline_id: selectedPipeline,
      query: query.trim(),
      top_k: topK,
    };

    onExecute?.(request);
  };

  return (
    <div className="bg-[#0F172A] border border-[#1E293B] rounded-2xl p-6">
      <h2 className="text-xl font-semibold text-white mb-4 flex items-center gap-2">
        <Search className="w-5 h-5 text-[#7C3AED]" />
        Query Input
      </h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        {/* Pipeline Selector */}
        <div>
          <label htmlFor="pipeline" className="block text-sm font-medium text-[#94A3B8] mb-2">
            Pipeline
          </label>
          <select
            id="pipeline"
            value={selectedPipeline}
            onChange={(e) => setSelectedPipeline(e.target.value)}
            className="w-full bg-[#0D1629] border border-[#1E293B] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#4C1D95] transition-colors"
            disabled={isLoading}
          >
            <option value="">Select a pipeline...</option>
            <option value="pipeline-1">Customer Support RAG v1.2</option>
            <option value="pipeline-2">Product Documentation v2.0</option>
            <option value="pipeline-3">Technical Q&A v1.5</option>
          </select>
        </div>

        {/* Query Input */}
        <div>
          <label htmlFor="query" className="block text-sm font-medium text-[#94A3B8] mb-2">
            Natural Language Query
          </label>
          <textarea
            id="query"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Enter your query... (e.g., How do I reset my password?)"
            rows={3}
            className="w-full bg-[#0D1629] border border-[#1E293B] rounded-lg px-4 py-3 text-white placeholder-[#64748B] focus:outline-none focus:ring-2 focus:ring-[#4C1D95] resize-none transition-colors"
            disabled={isLoading}
          />
        </div>

        {/* Advanced Options */}
        <div className="flex items-center gap-4">
          <div className="flex-1">
            <label htmlFor="topK" className="block text-sm font-medium text-[#94A3B8] mb-2">
              Top-K Results
            </label>
            <input
              id="topK"
              type="number"
              min={1}
              max={20}
              value={topK}
              onChange={(e) => setTopK(parseInt(e.target.value) || 5)}
              className="w-full bg-[#0D1629] border border-[#1E293B] rounded-lg px-4 py-2.5 text-white focus:outline-none focus:ring-2 focus:ring-[#4C1D95] transition-colors"
              disabled={isLoading}
            />
          </div>
        </div>

        {/* Action Buttons */}
        <div className="flex items-center gap-3 pt-2">
          <button
            type="submit"
            disabled={isLoading || !query.trim() || !selectedPipeline}
            className="bg-[#7C3AED] hover:bg-[#A78BFA] disabled:bg-[#1E293B] disabled:text-[#64748B] text-white px-6 py-2.5 rounded-lg font-medium transition-colors flex items-center gap-2"
          >
            {isLoading ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                Running Retrieval...
              </>
            ) : (
              <>
                <Search className="w-4 h-4" />
                Run Retrieval
              </>
            )}
          </button>

          <button
            type="button"
            onClick={() => {
              setQuery('');
              setSelectedPipeline('');
              setTopK(5);
            }}
            disabled={isLoading}
            className="bg-transparent border border-[#1E293B] hover:border-[#7C3AED] text-[#94A3B8] hover:text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
          >
            Clear
          </button>

          <button
            type="button"
            disabled={isLoading}
            className="ml-auto bg-transparent border border-[#1E293B] hover:border-[#7C3AED] text-[#94A3B8] hover:text-white px-4 py-2.5 rounded-lg transition-colors flex items-center gap-2"
          >
            <History className="w-4 h-4" />
            History
          </button>
        </div>
      </form>

      {/* Info Banner */}
      <div className="mt-4 p-3 bg-[#1E293B] border border-[#334155] rounded-lg">
        <p className="text-xs text-[#94A3B8]">
          <span className="font-semibold text-[#7C3AED]">Tip:</span> Use natural language queries.
          The system will rewrite vague queries and run hybrid search (Dense + BM25 + Reranker).
        </p>
      </div>
    </div>
  );
}
