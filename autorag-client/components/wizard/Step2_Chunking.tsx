"use client";

import type { ChunkStrategy } from "@/types";

interface ChunkOption {
  value: ChunkStrategy;
  title: string;
  description: string;
}

const OPTIONS: ChunkOption[] = [
  {
    value: "semantic",
    title: "Semantic",
    description: "Split on meaning boundaries via embeddings. Best general-purpose default.",
  },
  {
    value: "hierarchical",
    title: "Hierarchical",
    description: "Parent/child chunks preserve document structure. Best for long, sectioned docs.",
  },
  {
    value: "late-chunking",
    title: "Late Chunking",
    description: "Embed the full context first, then chunk. Best retrieval fidelity, higher cost.",
  },
];

interface Step2ChunkingProps {
  value: ChunkStrategy;
  onChange: (value: ChunkStrategy) => void;
}

/** Step 2 — chunking strategy selector (radio cards). Matches the frozen ChunkStrategy enum. */
export function Step2_Chunking({ value, onChange }: Step2ChunkingProps) {
  return (
    <fieldset className="space-y-4">
      <legend className="text-lg font-semibold text-slate-100">Chunking strategy</legend>
      <p className="-mt-2 text-sm text-slate-400">How documents are split before embedding.</p>

      <div className="grid gap-3 sm:grid-cols-3">
        {OPTIONS.map((opt) => {
          const selected = value === opt.value;
          return (
            <label
              key={opt.value}
              className={[
                "cursor-pointer rounded-xl border p-4 transition-colors",
                selected
                  ? "border-accent bg-accent/10"
                  : "border-line bg-bg-input hover:border-accent/50",
              ].join(" ")}
            >
              <input
                type="radio"
                name="chunk_strategy"
                value={opt.value}
                checked={selected}
                onChange={() => onChange(opt.value)}
                className="sr-only"
              />
              <span className="block text-sm font-semibold text-slate-100">{opt.title}</span>
              <span className="mt-1 block text-xs text-slate-400">{opt.description}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
