"use client";

import { ShieldCheck, ShieldAlert } from "lucide-react";

interface HallucinationScoreProps {
  passed: boolean;
  failureTaxonomy: string[];
}

const FAILURE_LABELS: Record<string, string> = {
  "F-01": "Retrieval Failure",
  "F-02": "Hallucination",
  "F-03": "Latency Regression",
  "F-04": "Cost Explosion",
  "F-05": "Prompt Injection",
};

export function HallucinationScore({ passed, failureTaxonomy }: HallucinationScoreProps) {
  const Icon = passed ? ShieldCheck : ShieldAlert;

  return (
    <div
      className={`rounded-lg border p-4 ${
        passed
          ? "border-emerald-800 bg-emerald-950/30"
          : "border-red-800 bg-red-950/30"
      }`}
    >
      <div className="flex items-center gap-3">
        <Icon
          className={`h-8 w-8 shrink-0 ${passed ? "text-emerald-400" : "text-red-400"}`}
          aria-hidden="true"
        />
        <div>
          <p
            className={`text-sm font-semibold ${
              passed ? "text-emerald-300" : "text-red-300"
            }`}
          >
            Adversarial Benchmark
          </p>
          <p
            className={`text-xs ${passed ? "text-emerald-400/70" : "text-red-400/70"}`}
          >
            {passed
              ? "Passed — no hallucinations detected"
              : "Failed — fabricated answers detected"}
          </p>
        </div>
        <span
          className={`ml-auto shrink-0 rounded-full px-3 py-1 text-xs font-bold ${
            passed
              ? "bg-emerald-900/60 text-emerald-300"
              : "bg-red-900/60 text-red-300"
          }`}
        >
          {passed ? "PASS" : "FAIL"}
        </span>
      </div>

      {!passed && failureTaxonomy.length > 0 && (
        <div className="mt-3 flex flex-wrap gap-2">
          {failureTaxonomy.map((code) => (
            <span
              key={code}
              className="rounded-full border border-red-800/60 bg-red-950/50 px-2.5 py-0.5 text-[11px] text-red-400"
            >
              {code}: {FAILURE_LABELS[code] ?? code}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
