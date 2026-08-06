import { describe, expect, it } from "vitest";

import { deriveSingleEvalInsights } from "@/lib/evaluation-insights";
import type { ScoreResult } from "@/types";

function makeScore(overrides: Partial<ScoreResult> = {}): ScoreResult {
  return {
    run_id: "018fcf7c-0d73-7e8a-b4f5-5e4f8f3a1b2c",
    pipeline_id: "pipe-001",
    status: "completed",
    unified_score: 0.9,
    recall: 0.9,
    quality: 0.9,
    faithfulness: 0.9,
    latency_p95_ms: 1200,
    adversarial_passed: true,
    ragas_metrics: { context_recall: 0.9, context_precision: 0.9, answer_relevancy: 0.9 },
    failure_taxonomy: [],
    cost_per_query_usd: 0.002,
    total_tokens: 1500,
    llm_provider_used: "gemini-flash-3.5",
    ...overrides,
  };
}

describe("deriveSingleEvalInsights", () => {
  it("returns null when there is no score yet", () => {
    expect(deriveSingleEvalInsights(null)).toBeNull();
  });

  it("returns null when unified_score was never computed", () => {
    expect(deriveSingleEvalInsights(makeScore({ unified_score: null }))).toBeNull();
  });

  it("reports healthy/deploy-eligible for a genuinely passing run, with a Compare Versions next action", () => {
    // Priority 2 workflow-stepper fix (07-Aug-2026): a deploy-eligible run
    // previously had no nextAction at all -- now points to Compare Versions,
    // the natural next step in the pipeline journey before an actual deploy.
    const insight = deriveSingleEvalInsights(makeScore());
    expect(insight?.status).toBe("healthy");
    expect(insight?.nextAction?.label).toBe("Compare Versions");
    expect(insight?.nextAction?.href).toContain("/evolution?pipeline_id=pipe-001");
  });

  it("reports critical with a hard-block summary when faithfulness is below the floor", () => {
    const insight = deriveSingleEvalInsights(makeScore({ unified_score: 0.33, faithfulness: 0.25 }));
    expect(insight?.status).toBe("critical");
    expect(insight?.summary).toMatch(/hard-block/i);
    expect(insight?.nextAction?.href).toContain("/diagnose?pipeline_id=pipe-001");
  });

  it("reports critical when the adversarial benchmark failed, even with a high score", () => {
    const insight = deriveSingleEvalInsights(makeScore({ unified_score: 0.92, adversarial_passed: false }));
    expect(insight?.status).toBe("critical");
    expect(insight?.summary).toMatch(/adversarial/i);
  });

  it("reports warning with a next action for a HITL-band score", () => {
    const insight = deriveSingleEvalInsights(makeScore({ unified_score: 0.75, faithfulness: 0.8 }));
    expect(insight?.status).toBe("warning");
    expect(insight?.nextAction).toBeDefined();
  });

  it("suggests Open Diagnoser for a blocked run that hasn't been diagnosed yet", () => {
    const insight = deriveSingleEvalInsights(
      makeScore({ unified_score: 0.33, faithfulness: 0.25, failure_taxonomy: [] }),
    );
    expect(insight?.nextAction?.label).toBe("Open Diagnoser");
  });

  it("suggests Run Improver instead of Open Diagnoser once Diagnoser has already classified the run", () => {
    // Priority 2 workflow-stepper fix (07-Aug-2026): previously this always
    // said "Open Diagnoser" even after diagnoser_node had genuinely already
    // run and classified the failure (score.failure_taxonomy non-empty) --
    // live-verified this session that failure_taxonomy is real once
    // Diagnoser runs, not a fallback/inferred value.
    const insight = deriveSingleEvalInsights(
      makeScore({ unified_score: 0.33, faithfulness: 0.0, failure_taxonomy: ["F-03"] }),
    );
    expect(insight?.nextAction?.label).toBe("Run Improver");
    expect(insight?.nextAction?.href).toContain("/improve?pipeline_id=pipe-001");
    expect(insight?.nextAction?.description).toContain("F-03");
  });
});
