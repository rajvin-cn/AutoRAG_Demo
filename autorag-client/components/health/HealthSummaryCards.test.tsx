import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { HealthSummaryCards } from "@/components/health/HealthSummaryCards";

describe("HealthSummaryCards", () => {
  it("renders overall status, uptime, latency, and alerts", () => {
    render(<HealthSummaryCards status="healthy" uptimeRatio={0.998} latencyMs={42} alerts={0} />);
    expect(screen.getByText("Healthy")).toBeInTheDocument();
    expect(screen.getByText("99.8%")).toBeInTheDocument();
    expect(screen.getByText("42 ms")).toBeInTheDocument();
  });

  it("emphasizes a critical status and a non-zero alert count", () => {
    render(<HealthSummaryCards status="critical" uptimeRatio={0.5} latencyMs={null} alerts={1} />);
    expect(screen.getByText("Critical")).toHaveClass("text-red-400");
    expect(screen.getByText("—")).toBeInTheDocument(); // failed-probe latency
    expect(screen.getByText("1")).toHaveClass("text-red-400");
  });
});
