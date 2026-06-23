import { describe, expect, it, vi } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";

import { Step5_Evaluation } from "@/components/wizard/Step5_Evaluation";
import { DEFAULT_SCORING_WEIGHTS, type EvaluationConfig } from "@/lib/wizard";

function makeConfig(overrides: Partial<EvaluationConfig> = {}): EvaluationConfig {
  return {
    unified_score_gate: 0.85,
    scoring_weights: { ...DEFAULT_SCORING_WEIGHTS },
    ...overrides,
  };
}

describe("Step5_Evaluation", () => {
  it("confirms valid weights summing to 1.00", () => {
    render(
      <Step5_Evaluation value={makeConfig()} onGateChange={vi.fn()} onWeightChange={vi.fn()} />,
    );
    expect(screen.getByText(/weights sum: 1\.00/i)).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
  });

  it("flags weights that do not sum to 1.00", () => {
    const value = makeConfig({
      scoring_weights: { recall: 0.9, quality: 0.35, faithfulness: 0.25, latency: 0.1, cost: 0.05 },
    });
    render(<Step5_Evaluation value={value} onGateChange={vi.fn()} onWeightChange={vi.fn()} />);
    expect(screen.getByRole("alert")).toHaveTextContent(/must equal 1\.00/i);
  });

  it("emits weight changes", () => {
    const onWeightChange = vi.fn();
    render(
      <Step5_Evaluation
        value={makeConfig()}
        onGateChange={vi.fn()}
        onWeightChange={onWeightChange}
      />,
    );
    // Quality (0.35) is the only weight with a unique default value.
    const qualityInput = screen.getByDisplayValue("0.35");
    fireEvent.change(qualityInput, { target: { value: "0.4" } });
    expect(onWeightChange).toHaveBeenCalledWith("quality", 0.4);
  });
});
