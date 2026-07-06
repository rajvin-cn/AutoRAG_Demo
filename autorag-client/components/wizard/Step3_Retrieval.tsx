"use client";

import type { RetrievalConfig } from "@/lib/wizard";

interface Step3RetrievalProps {
  value: RetrievalConfig;
  onChange: (patch: Partial<RetrievalConfig>) => void;
}

/* ── Query processing feature toggles (matches reference Screen 2) ─ */
interface FeatureToggle {
  key: keyof RetrievalConfig | "query_rewriting" | "hyde" | "multi_query" | "query_decomposition" | "step_back" | "intent_classification" | "entity_extraction" | "keyword_augmentation";
  label: string;
  desc: string;
  defaultOn: boolean;
}

const FEATURES: FeatureToggle[] = [
  { key: "query_rewriting", label: "Query Rewriting", desc: "Rewrite queries for better retrieval", defaultOn: true },
  { key: "hyde", label: "HyDE", desc: "Hypothetical Document Embeddings", defaultOn: false },
  { key: "multi_query", label: "Multi-query Expansion", desc: "Generate multiple query variations", defaultOn: false },
  { key: "query_decomposition", label: "Query Decomposition", desc: "Break complex queries into sub-queries", defaultOn: false },
  { key: "step_back", label: "Step-back Prompting", desc: "Generate higher-level abstraction", defaultOn: false },
  { key: "intent_classification", label: "Intent Classification", desc: "Classify intent of the query", defaultOn: false },
  { key: "entity_extraction", label: "Entity Extraction", desc: "Extract entities from user query", defaultOn: false },
  { key: "keyword_augmentation", label: "Keyword Augmentation", desc: "Enhance queries with relevant keywords", defaultOn: false },
];

export function Step3_Retrieval({ value, onChange }: Step3RetrievalProps) {
  /* Feature toggle state stored in retrieval config via extended keys */
  const toggles = (value as unknown as Record<string, boolean>);

  function handleToggle(key: string) {
    onChange({ [key]: !toggles[key] } as Partial<RetrievalConfig>);
  }

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-h5 font-semibold text-gray-800">Configure Query Processing</h2>
        <p className="mt-1 text-body-sm text-gray-500">
          Select techniques to enhance and transform user queries before retrieval.
        </p>
      </div>

      {/* Feature toggle grid */}
      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        {FEATURES.map((feat) => {
          const isOn = toggles[feat.key] ?? feat.defaultOn;
          return (
            <div
              key={feat.key}
              className={[
                "flex items-start justify-between gap-3 rounded-xl border p-4 transition-colors",
                isOn ? "border-accent/40 bg-accent/5" : "border-gray-200 bg-bg-main",
              ].join(" ")}
            >
              <div className="min-w-0 flex-1">
                <p className={["text-sm font-semibold", isOn ? "text-gray-800" : "text-gray-600"].join(" ")}>
                  {feat.label}
                  {feat.key === "hyde" && (
                    <span className="ml-1.5 rounded-full bg-blue-500/10 px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wide text-blue-400">
                      BETA
                    </span>
                  )}
                </p>
                <p className="mt-0.5 text-[11px] text-gray-400 leading-tight">{feat.desc}</p>
              </div>
              {/* Toggle */}
              <button
                type="button"
                role="switch"
                aria-checked={isOn}
                onClick={() => handleToggle(feat.key)}
                className={[
                  "relative h-5 w-9 shrink-0 rounded-full transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-accent",
                  isOn ? "bg-accent" : "bg-gray-50",
                ].join(" ")}
              >
                <span
                  className={[
                    "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform",
                    isOn ? "left-[calc(100%-1.125rem)]" : "left-0.5",
                  ].join(" ")}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Retrieval tuning — collapsed section */}
      <details className="group rounded-xl border border-gray-200 bg-bg-main">
        <summary className="flex cursor-pointer list-none items-center justify-between px-4 py-3 text-sm font-medium text-gray-600 hover:text-gray-800">
          Advanced retrieval settings
          <svg className="h-4 w-4 text-gray-400 transition-transform group-open:rotate-180" viewBox="0 0 20 20" fill="currentColor" aria-hidden="true">
            <path fillRule="evenodd" d="M5.293 7.293a1 1 0 011.414 0L10 10.586l3.293-3.293a1 1 0 111.414 1.414l-4 4a1 1 0 01-1.414 0l-4-4a1 1 0 010-1.414z" />
          </svg>
        </summary>
        <div className="border-t border-gray-200 px-4 py-4 space-y-4">
          <SliderField
            label="Dense weight"
            hint="Share of dense (vector) vs. sparse (BM25) scoring"
            value={value.dense_weight}
            min={0} max={1} step={0.05}
            onChange={(dense_weight) => onChange({ dense_weight })}
          />
          <SliderField
            label="Hybrid ratio"
            hint="Blend factor when fusing dense + sparse results"
            value={value.hybrid_ratio}
            min={0} max={1} step={0.05}
            onChange={(hybrid_ratio) => onChange({ hybrid_ratio })}
          />
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-800">Cross-encoder reranker</p>
              <p className="text-xs text-gray-400">Cohere Rerank v3 &rarr; BGE fallback</p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={value.reranker_enabled}
              onClick={() => onChange({ reranker_enabled: !value.reranker_enabled })}
              className={[
                "relative h-5 w-9 rounded-full transition-colors",
                value.reranker_enabled ? "bg-accent" : "bg-gray-50",
              ].join(" ")}
            >
              <span
                className={[
                  "absolute top-0.5 h-4 w-4 rounded-full bg-white shadow transition-transform",
                  value.reranker_enabled ? "left-[calc(100%-1.125rem)]" : "left-0.5",
                ].join(" ")}
              />
            </button>
          </div>
          <div className="flex items-center gap-3">
            <label htmlFor="retrieval_k" className="text-sm font-medium text-gray-800 whitespace-nowrap">
              Top-K
            </label>
            <input
              id="retrieval_k"
              type="number"
              min={1} max={50} step={1}
              value={value.retrieval_k}
              onChange={(e) => onChange({ retrieval_k: Number(e.target.value) })}
              className="w-24 rounded-lg border border-gray-200 bg-gray-50 px-3 py-1.5 text-sm text-gray-800 focus:border-accent focus:outline-none font-mono"
            />
            <span className="text-xs text-gray-400">chunks per query (1–50)</span>
          </div>
        </div>
      </details>
    </div>
  );
}

function SliderField({
  label, hint, value, min, max, step, onChange,
}: {
  label: string; hint: string; value: number;
  min: number; max: number; step: number; onChange: (v: number) => void;
}) {
  return (
    <div className="space-y-1.5">
      <div className="flex items-center justify-between">
        <span className="text-sm font-medium text-gray-700">{label}</span>
        <span className="font-mono text-xs text-accent-light">{value.toFixed(2)}</span>
      </div>
      <input
        type="range" min={min} max={max} step={step} value={value}
        onChange={(e) => onChange(Number(e.target.value))}
        className="w-full accent-accent" aria-label={label}
      />
      <span className="text-[11px] text-gray-400">{hint}</span>
    </div>
  );
}
