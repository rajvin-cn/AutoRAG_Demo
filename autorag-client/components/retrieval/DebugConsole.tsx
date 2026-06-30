"use client";

import { useState } from "react";
import { ChevronDown, ChevronRight, Terminal } from "lucide-react";

import type { QueryResult } from "@/types";

interface DebugConsoleProps {
  result: QueryResult;
}

export function DebugConsole({ result }: DebugConsoleProps) {
  const [open, setOpen] = useState(false);

  const debugData = {
    pipeline_id: result.pipeline_id,
    original_query: result.original_query,
    rewritten_query: result.rewritten_query,
    total_latency_ms: result.total_latency_ms,
    chunks_retrieved: result.chunks.length,
    stage_latencies: result.stage_latencies,
    ...(result.total_tokens !== undefined && { total_tokens: result.total_tokens }),
    ...(result.request_payload !== undefined && { request: result.request_payload }),
    ...(result.response_payload !== undefined && { response: result.response_payload }),
  };

  return (
    <div className="overflow-hidden rounded-xl border border-line bg-bg-card">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        aria-expanded={open}
        className="flex w-full items-center gap-2 px-4 py-3 text-left text-xs font-semibold uppercase tracking-wide text-slate-400 hover:text-slate-200 motion-safe:transition-colors"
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
        <div className="border-t border-line bg-bg-main px-4 py-4">
          <pre className="overflow-x-auto font-mono text-[11px] leading-relaxed text-slate-300">
            {JSON.stringify(debugData, null, 2)}
          </pre>
        </div>
      )}
    </div>
  );
}
