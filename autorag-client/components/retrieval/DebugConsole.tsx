"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Terminal } from "lucide-react";

import type { RetrievalResult } from "@/types";

interface DebugConsoleProps {
  result: RetrievalResult;
}

export function DebugConsole({ result }: DebugConsoleProps) {
  const [open, setOpen] = useState(false);

  const debugData = {
    query_id: result.query_id,
    x_trace_id: result.x_trace_id,
    original_query: result.original_query,
    rewritten_query: result.rewritten_query,
    chunks_retrieved: result.chunks.length,
    stages: result.stages,
    metrics: result.metrics,
  };

  return (
    <div className="overflow-hidden rounded-xl border border-gray-200 bg-white">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-gray-500 hover:text-gray-700 motion-safe:transition-colors"
      >
        {open ? (
          <ChevronDown className="h-4 w-4 shrink-0" aria-hidden="true" />
        ) : (
          <ChevronRight className="h-4 w-4 shrink-0" aria-hidden="true" />
        )}
        <Terminal className="h-4 w-4 shrink-0" aria-hidden="true" />
        Debug Console
      </button>
      {open && (
        <div className="border-t border-gray-200 bg-bg-main px-4 py-4">
          <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-gray-600">
            {JSON.stringify(debugData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
