import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { PipelineStatusBadge } from "@/components/dashboard/PipelineStatusBadge";

describe("PipelineStatusBadge", () => {
  it("renders the ready status with green classes", () => {
    render(<PipelineStatusBadge status="ready" />);
    const badge = screen.getByText("Ready");
    expect(badge).toHaveAttribute("data-status", "ready");
    // 13-Jul-2026 contrast correction: these were dark-theme classes
    // (text-green-400 on bg-green-900/30) that read as washed-out/disabled
    // on the light Mission Control shell -- now real light-theme badge tokens.
    expect(badge.className).toContain("#027A48");
  });

  it("renders failed with warning styling", () => {
    render(<PipelineStatusBadge status="failed" />);
    expect(screen.getByText("Failed").className).toContain("#B42318");
  });

  it("renders decommissioned with muted styling", () => {
    render(<PipelineStatusBadge status="decommissioned" />);
    expect(screen.getByText("Decommissioned")).toHaveAttribute("data-status", "decommissioned");
  });
});
