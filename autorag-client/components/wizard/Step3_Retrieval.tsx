"use client";

import type { RetrievalConfig } from "@/lib/wizard";

interface Step3RetrievalProps {
  value: RetrievalConfig;
  onChange: (patch: Partial<RetrievalConfig>) => void;
}

/** Step 3 — retrieval tuning: dense weight, hybrid ratio, reranker, top-k. */
export function Step3_Retrieval({ value, onChange }: Step3RetrievalProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">Retrieval configuration</h2>
        <p className="mt-1 text-sm text-slate-400">
          Tune the dense/hybrid balance and how many chunks each query retrieves.
        </p>
      </div>

      <SliderField
        label="Dense weight"
        hint="Share of dense (vector) vs. sparse (BM25) scoring."
        value={value.dense_weight}
        min={0}
        max={1}
        step={0.05}
        onChange={(dense_weight) => onChange({ dense_weight })}
      />

      <SliderField
        label="Hybrid ratio"
        hint="Blend factor applied when fusing dense + sparse results."
        value={value.hybrid_ratio}
        min={0}
        max={1}
        step={0.05}
        onChange={(hybrid_ratio) => onChange({ hybrid_ratio })}
      />

      <div className="flex items-center justify-between rounded-lg border border-line bg-bg-input px-4 py-3">
        <div>
          <p className="text-sm font-medium text-slate-100">Cross-encoder reranker</p>
          <p className="text-xs text-slate-400">Cohere Rerank v3 → BGE fallback (Rule 50).</p>
        </div>
        <label className="inline-flex cursor-pointer items-center">
          <input
            type="checkbox"
            checked={value.reranker_enabled}
            onChange={(e) => onChange({ reranker_enabled: e.target.checked })}
            className="peer sr-only"
          />
          <span className="relative h-6 w-11 rounded-full bg-bg-card-hover transition-colors peer-checked:bg-accent peer-focus-visible:ring-2 peer-focus-visible:ring-accent-light after:absolute after:left-0.5 after:top-0.5 after:h-5 after:w-5 after:rounded-full after:bg-white after:transition-transform peer-checked:after:translate-x-5" />
        </label>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-slate-100">Top-K (retrieval_k)</span>
        <input
          type="number"
          min={1}
          max={50}
          step={1}
          value={value.retrieval_k}
          onChange={(e) => onChange({ retrieval_k: Number(e.target.value) })}
          className="mt-1 w-28 rounded-lg border border-line bg-bg-input px-3 py-2 text-sm text-slate-100 focus:border-accent focus:outline-none"
        />
        <span className="ml-2 text-xs text-slate-500">chunks per query (1–50)</span>
      </label>
    </div>
  );
}

interface SliderFieldProps {
  label: string;
  hint: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (value: number) => void;
}

function SliderField({ label, hint, value, min, max, step, onChange }: SliderFieldProps) {
  return (
    <label className="block">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-slate-100">{label}</span>
        <span className="font-mono text-xs text-accent-light">{value.toFixed(2)}</span>
      </div>
      <input
        type="range"
        min={min}
        max={max}
        step={step}
        value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="mt-2 w-full accent-accent"
        aria-label={label}
      />
      <span className="text-xs text-slate-500">{hint}</span>
    </label>
  );
}
