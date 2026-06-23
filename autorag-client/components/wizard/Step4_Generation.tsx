"use client";

import type { GenerationConfig } from "@/lib/wizard";
import type { LLMProvider } from "@/types";

/** Provider options in failover-chain order (CLAUDE.md §1). */
const PROVIDERS: { value: LLMProvider; label: string }[] = [
  { value: "gemini-flash-3.5", label: "Gemini Flash 3.5 (primary)" },
  { value: "kimi-k2.6", label: "KiMi K2.6 (fallback)" },
  { value: "gemini-3.5", label: "Gemini 3.5 (last resort)" },
];

interface Step4GenerationProps {
  value: GenerationConfig;
  onChange: (patch: Partial<GenerationConfig>) => void;
}

/** Step 4 — generation config: provider, max tokens, temperature. */
export function Step4_Generation({ value, onChange }: Step4GenerationProps) {
  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">Generation configuration</h2>
        <p className="mt-1 text-sm text-slate-400">
          Primary LLM and decoding parameters. Failover is automatic at runtime.
        </p>
      </div>

      <label className="block">
        <span className="text-sm font-medium text-slate-100">Provider</span>
        <select
          value={value.provider}
          onChange={(e) => onChange({ provider: e.target.value as LLMProvider })}
          className="mt-1 w-full max-w-sm rounded-lg border border-line bg-bg-input px-3 py-2 text-sm text-slate-100 focus:border-accent focus:outline-none"
        >
          {PROVIDERS.map((p) => (
            <option key={p.value} value={p.value}>
              {p.label}
            </option>
          ))}
        </select>
      </label>

      <label className="block">
        <span className="text-sm font-medium text-slate-100">Max tokens</span>
        <input
          type="number"
          min={1}
          max={8192}
          step={1}
          value={value.max_tokens}
          onChange={(e) => onChange({ max_tokens: Number(e.target.value) })}
          className="mt-1 w-32 rounded-lg border border-line bg-bg-input px-3 py-2 text-sm text-slate-100 focus:border-accent focus:outline-none"
        />
        <span className="ml-2 text-xs text-slate-500">1–8192</span>
      </label>

      <label className="block">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-100">Temperature</span>
          <span className="font-mono text-xs text-accent-light">{value.temperature.toFixed(2)}</span>
        </div>
        <input
          type="range"
          min={0}
          max={2}
          step={0.1}
          value={value.temperature}
          onChange={(e) => onChange({ temperature: Number(e.target.value) })}
          className="mt-2 w-full max-w-sm accent-accent"
          aria-label="Temperature"
        />
        <span className="text-xs text-slate-500">Lower = more deterministic, grounded answers.</span>
      </label>
    </div>
  );
}
