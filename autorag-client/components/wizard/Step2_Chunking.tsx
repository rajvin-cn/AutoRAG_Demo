"use client";

import { useState } from "react";
import type { ChunkStrategy } from "@/types";

interface ChunkOption {
  value: ChunkStrategy;
  title: string;
  description: string;
}

const OPTIONS: ChunkOption[] = [
  { value: "semantic", title: "Semantic", description: "Split on meaning boundaries via embeddings. Best general-purpose default." },
  { value: "hierarchical", title: "Hierarchical", description: "Parent/child chunks preserve document structure. Best for long, sectioned docs." },
  { value: "late-chunking", title: "Late Chunking", description: "Embed the full context first, then chunk. Best retrieval fidelity, higher cost." },
];

const STRATEGY_LABEL: Record<ChunkStrategy, string> = {
  semantic: "Semantic Chunker",
  hierarchical: "Hierarchical Text Splitter",
  "late-chunking": "Late Chunking (Embed-First)",
};

interface Step2ChunkingProps {
  value: ChunkStrategy;
  onChange: (value: ChunkStrategy) => void;
}

const PREVIEW_TEXT = `This is a preview of how your document will be chunked.

------ Chunk 1 ------
Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud.

------ Chunk 2 ------
Cras vehicula, mi eget laoreet eleifend, libero ex suscipit dui, nec ultrices lorem...

------ Chunk 3 ------
Fusce euismod, nisl eget consectetur egestas, nisl nunc...`;

export function Step2_Chunking({ value, onChange }: Step2ChunkingProps) {
  const [chunkSize, setChunkSize] = useState(1000);
  const [chunkOverlap, setChunkOverlap] = useState(200);
  const [separator, setSeparator] = useState("\\n\\n (New Line)");
  const [keepParent, setKeepParent] = useState(true);

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-h5 font-semibold text-slate-100">Configure Chunking</h2>
        <p className="mt-1 text-body-sm text-slate-400">
          Split documents into chunks that will be embedded and stored.
        </p>
      </div>

      {/* Two-column layout: config + preview */}
      <div className="grid gap-5 lg:grid-cols-2">
        {/* Left: config */}
        <div className="space-y-4">
          {/* Strategy dropdown */}
          <div className="space-y-1.5">
            <label htmlFor="chunk-strategy" className="block text-xs font-medium uppercase tracking-wide text-slate-400">
              Chunking Strategy
            </label>
            <select
              id="chunk-strategy"
              value={value}
              onChange={(e) => onChange(e.target.value as ChunkStrategy)}
              className="w-full rounded-lg border border-line bg-bg-input px-3 py-2.5 text-sm text-slate-200 focus:border-accent focus:outline-none appearance-none"
            >
              {OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {STRATEGY_LABEL[opt.value]}
                </option>
              ))}
            </select>
            <p className="text-[11px] text-slate-500">
              {OPTIONS.find((o) => o.value === value)?.description}
            </p>
          </div>

          {/* Chunk size */}
          <div className="space-y-1.5">
            <label htmlFor="chunk-size" className="block text-xs font-medium uppercase tracking-wide text-slate-400">
              Chunk Size
            </label>
            <div className="flex items-center gap-2">
              <input
                id="chunk-size"
                type="number"
                min={100} max={4000} step={50}
                value={chunkSize}
                onChange={(e) => setChunkSize(Number(e.target.value))}
                className="w-full rounded-lg border border-line bg-bg-input px-3 py-2.5 text-sm font-mono text-slate-200 focus:border-accent focus:outline-none"
              />
              <span className="shrink-0 text-xs text-slate-500">characters</span>
            </div>
          </div>

          {/* Chunk overlap */}
          <div className="space-y-1.5">
            <label htmlFor="chunk-overlap" className="block text-xs font-medium uppercase tracking-wide text-slate-400">
              Chunk Overlap
            </label>
            <div className="flex items-center gap-2">
              <input
                id="chunk-overlap"
                type="number"
                min={0} max={500} step={10}
                value={chunkOverlap}
                onChange={(e) => setChunkOverlap(Number(e.target.value))}
                className="w-full rounded-lg border border-line bg-bg-input px-3 py-2.5 text-sm font-mono text-slate-200 focus:border-accent focus:outline-none"
              />
              <span className="shrink-0 text-xs text-slate-500">characters</span>
            </div>
          </div>

          {/* Separator */}
          <div className="space-y-1.5">
            <label htmlFor="separator" className="block text-xs font-medium uppercase tracking-wide text-slate-400">
              Separator
            </label>
            <select
              id="separator"
              value={separator}
              onChange={(e) => setSeparator(e.target.value)}
              className="w-full rounded-lg border border-line bg-bg-input px-3 py-2.5 text-sm text-slate-200 focus:border-accent focus:outline-none appearance-none"
            >
              <option value="\\n\\n (New Line)">{"\\n\\n (New Line)"}</option>
              <option value=". (Period)">{". (Period)"}</option>
              <option value="custom">Custom&hellip;</option>
            </select>
          </div>

          {/* Keep parent document toggle */}
          <div className="flex items-center justify-between rounded-xl border border-line bg-bg-main px-4 py-3">
            <div>
              <p className="text-sm font-medium text-slate-100">Keep Parent Document</p>
              <p className="text-[11px] text-slate-500">Preserve full document for hierarchical retrieval</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={keepParent}
              onClick={() => setKeepParent((v) => !v)}
              className={[
                "relative h-5 w-9 shrink-0 rounded-full transition-colors",
                keepParent ? "bg-accent" : "bg-bg-card-hover",
              ].join(" ")}
            >
              <span
                className={[
                  "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform",
                  keepParent ? "left-[calc(100%-1.125rem)]" : "left-0.5",
                ].join(" ")}
              />
            </button>
          </div>
        </div>

        {/* Right: preview */}
        <div className="space-y-2">
          <p className="text-xs font-medium uppercase tracking-wide text-slate-400">Preview</p>
          <div className="h-full min-h-[280px] rounded-xl border border-line bg-bg-main p-4 overflow-y-auto">
            <p className="text-[10px] font-medium uppercase tracking-widest text-slate-600 mb-3">
              {STRATEGY_LABEL[value]} &middot; {chunkSize} chars &middot; {chunkOverlap} overlap
            </p>
            <pre className="text-[11px] text-slate-400 leading-relaxed whitespace-pre-wrap font-mono">
              {PREVIEW_TEXT}
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
