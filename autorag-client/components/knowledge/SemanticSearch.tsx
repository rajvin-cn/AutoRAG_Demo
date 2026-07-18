"use client";

/**
 * Semantic Search — Chapter 32.9. Backed by the REAL 4-stage retrieval stack
 * (apiClient.queryRetrieval), which is per-pipeline — hence the pipeline selector
 * (user-confirmed scope model). Submitting runs a real similarity search over the
 * indexed knowledge and returns scored chunks.
 */

import { useState } from "react";
import { Search } from "lucide-react";

import { Card } from "@/components/ui/card";
import { pipelineDisplayName } from "@/lib/format";
import type { PipelineWithRun } from "@/types";

interface SemanticSearchProps {
  pipelines: PipelineWithRun[];
  pipelineId: string | null;
  onPipelineChange: (id: string | null) => void;
  onSearch: (query: string) => void;
  isSearching: boolean;
}

export function SemanticSearch({
  pipelines,
  pipelineId,
  onPipelineChange,
  onSearch,
  isSearching,
}: SemanticSearchProps) {
  const [query, setQuery] = useState("");

  const canSearch = Boolean(pipelineId) && query.trim().length > 0 && !isSearching;

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (canSearch) onSearch(query.trim());
  }

  return (
    <Card className="p-4">
      <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <label htmlFor="kb-pipeline" className="sr-only">
          Pipeline
        </label>
        <select
          id="kb-pipeline"
          value={pipelineId ?? ""}
          onChange={(e) => onPipelineChange(e.target.value || null)}
          disabled={pipelines.length === 0}
          className="w-full rounded-md border border-white/10 bg-white/[0.03] px-3 py-2 text-sm text-slate-100 focus:border-accent focus:outline-none disabled:opacity-50 sm:w-56"
        >
          {pipelines.length === 0 && <option value="">No pipelines</option>}
          {pipelines.map((p) => (
            <option key={p.id} value={p.id}>
              {pipelineDisplayName(p)}
            </option>
          ))}
        </select>

        <div className="relative flex-1">
          <Search
            className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-500"
            aria-hidden="true"
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search the knowledge base…"
            aria-label="Semantic search query"
            className="w-full rounded-md border border-white/10 bg-white/[0.03] py-2 pl-9 pr-3 text-sm text-slate-100 placeholder:text-slate-500 focus:border-accent focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={!canSearch}
          className="shrink-0 rounded-md bg-accent px-4 py-2 text-sm font-medium text-white transition-colors motion-safe:transition-colors hover:bg-accent-light disabled:cursor-not-allowed disabled:opacity-50"
        >
          {isSearching ? "Searching…" : "Search"}
        </button>
      </form>
      {!pipelineId && pipelines.length > 0 && (
        <p className="mt-2 text-xs text-slate-500">Select a pipeline to scope semantic search.</p>
      )}
    </Card>
  );
}
