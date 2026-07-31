/**
 * AI Insights — shared data model + provider interface (v4.0, 01-Aug-2026).
 *
 * v4 ships exactly one provider, `RuleBasedInsightsProvider`: every insight is
 * derived synchronously, client-side, from data the page already fetched --
 * no LLM call, no new backend endpoint, no network request. `AIInsightsCard`
 * (components/shared/AIInsightsCard.tsx) only depends on the `AIInsightsProvider`
 * interface below, not on how the insight was produced -- a future v5
 * `LLMInsightsProvider` (backend-routed, real model call, its own cost/token
 * guardrails per Rule 86) can implement the same interface without touching
 * the card or any of the five pages that use it today.
 *
 * Per-page derivation lives in one file each: observer-insights.ts,
 * diagnoser-insights.ts, improver-insights.ts, evaluation-insights.ts,
 * deploy-insights.ts. Every one of them is a pure function over already-real
 * data -- never fabricate a finding or recommendation the underlying data
 * doesn't support.
 */

/** Drives the card's status chip color -- "healthy" (green), "warning"
 * (amber), "critical" (red), "info" (blue, e.g. "nothing to optimize yet"). */
export type AIInsightStatus = "healthy" | "warning" | "critical" | "info";

export interface AIInsightFinding {
  text: string;
  /** "positive" renders a check, "warning" renders a caution mark -- must
   * reflect a real threshold comparison, never a cosmetic choice. */
  tone: "positive" | "warning";
}

export interface AIInsight {
  status: AIInsightStatus;
  /** 1-2 sentence plain-language summary of the page's current state. */
  summary: string;
  /** 3-6 short, concrete observations -- each must trace to a real value. */
  findings: AIInsightFinding[];
  /** 2-3 short, actionable suggestions. */
  recommendations: string[];
  /** Optional single most useful next step -- exactly one, not a list of options. */
  nextAction?: { label: string; description?: string; href: string };
}

/**
 * `getInsights()` is synchronous and returns `null` for "genuinely nothing
 * meaningful to say" -- callers must render the empty state rather than
 * showing a decorative panel. A future async provider (LLM-backed) would
 * need a different method shape (e.g. a Promise-returning variant plus a
 * loading state in the card) -- not added here since v4 has no such provider.
 */
export interface AIInsightsProvider {
  getInsights(): AIInsight | null;
}

/** v4's only provider -- wraps a plain value (already computed by a
 * `deriveXInsights()` pure function) so `AIInsightsCard` never needs to know
 * insights are rule-based rather than model-generated. */
export class RuleBasedInsightsProvider implements AIInsightsProvider {
  constructor(private readonly insight: AIInsight | null) {}

  getInsights(): AIInsight | null {
    return this.insight;
  }
}
