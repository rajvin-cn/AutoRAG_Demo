"use client";

import type { EvaluationConfig, ScoringWeights } from "@/lib/wizard";
import { weightsSum } from "@/lib/wizard";

const WEIGHT_FIELDS: { key: keyof ScoringWeights; label: string }[] = [
  { key: "recall", label: "Recall" },
  { key: "quality", label: "Quality" },
  { key: "faithfulness", label: "Faithfulness" },
  { key: "latency", label: "Latency (penalty)" },
  { key: "cost", label: "Cost (penalty)" },
];

interface Step5EvaluationProps {
  value: EvaluationConfig;
  onGateChange: (value: number) => void;
  onWeightChange: (key: keyof ScoringWeights, value: number) => void;
}

/**
 * Step 5 — evaluation thresholds: Unified Score gate + scoring weights.
 * Surfaces the canonical formula (CLAUDE.md §9) and validates weights sum to 1.00.
 */
export function Step5_Evaluation({ value, onGateChange, onWeightChange }: Step5EvaluationProps) {
  const sum = weightsSum(value.scoring_weights);
  const sumValid = Math.abs(sum - 1) <= 0.001;

  return (
    <div className="space-y-5">
      <div>
        <h2 className="text-lg font-semibold text-slate-100">Evaluation thresholds</h2>
        <p className="mt-1 text-sm text-slate-400">
          The Unified Score gates deployment. Weights must sum to 1.00.
        </p>
      </div>

      {/* Canonical formula (context) */}
      <pre className="overflow-x-auto rounded-lg border border-line bg-bg-input p-3 font-mono text-xs text-slate-300">
        Score = 0.25·Recall + 0.35·Quality + 0.25·Faithfulness − 0.10·Latency − 0.05·Cost
      </pre>

      <label className="block">
        <div className="flex items-center justify-between">
          <span className="text-sm font-medium text-slate-100">Unified Score gate</span>
          <span className="font-mono text-xs text-accent-light">
            {value.unified_score_gate.toFixed(2)}
          </span>
        </div>
        <input
          type="range"
          min={0}
          max={1}
          step={0.01}
          value={value.unified_score_gate}
          onChange={(e) => onGateChange(Number(e.target.value))}
          className="mt-2 w-full max-w-sm accent-accent"
          aria-label="Unified Score gate"
        />
        <span className="text-xs text-slate-500">
          Default 0.85 — production deploy-eligibility threshold.
        </span>
      </label>

      <fieldset className="space-y-3">
        <legend className="text-sm font-medium text-slate-100">Scoring weights</legend>
        <div className="grid gap-3 sm:grid-cols-2">
          {WEIGHT_FIELDS.map((f) => (
            <label key={f.key} className="flex items-center justify-between gap-3">
              <span className="text-sm text-slate-300">{f.label}</span>
              <input
                type="number"
                min={0}
                max={1}
                step={0.05}
                value={value.scoring_weights[f.key]}
                onChange={(e) => onWeightChange(f.key, Number(e.target.value))}
                className="w-24 rounded-lg border border-line bg-bg-input px-3 py-1.5 text-sm text-slate-100 focus:border-accent focus:outline-none"
              />
            </label>
          ))}
        </div>

        <p
          className={`text-xs ${sumValid ? "text-status-success" : "text-status-error"}`}
          role={sumValid ? undefined : "alert"}
        >
          Weights sum: {sum.toFixed(2)} {sumValid ? "✓" : "— must equal 1.00 to continue"}
        </p>
      </fieldset>
    </div>
  );
}
