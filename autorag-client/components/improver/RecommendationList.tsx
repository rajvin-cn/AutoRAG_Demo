import { FAILURE_CODE_INFO } from "@/types";
import type { Recommendation } from "@/lib/variant";

interface RecommendationListProps {
  recommendations: Recommendation[];
}

/**
 * §29.8 Improvement Recommendations. Each card shows the failure code, label, and
 * the config-change rationale (from lib/variant `FIX`). No fabricated confidence
 * or expected-impact percentages — nothing in the platform computes them.
 */
export function RecommendationList({ recommendations }: RecommendationListProps) {
  if (recommendations.length === 0) {
    return (
      <div className="rounded-xl border border-gray-200 bg-white p-6 text-sm text-gray-500">
        No recommendations — the latest run reports no active failures.
      </div>
    );
  }

  return (
    <div className="space-y-4 rounded-xl border border-gray-200 bg-white p-5">
      {recommendations.map((rec) => (
        <div key={rec.code}>
          <p className="text-xs font-semibold uppercase tracking-wide text-gray-400">
            <span className="font-mono text-amber-400">{rec.code}</span> {rec.label}
          </p>
          <p className="mt-1 text-sm text-gray-600">{rec.rationale}</p>
          <p className="mt-1 text-xs text-gray-400">{FAILURE_CODE_INFO[rec.code].description}</p>
        </div>
      ))}
    </div>
  );
}
