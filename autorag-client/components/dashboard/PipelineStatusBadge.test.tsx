import { describe, expect, it } from "vitest";
import { render, screen } from "@testing-library/react";

import { PipelineStatusBadge } from "@/components/dashboard/PipelineStatusBadge";

describe("PipelineStatusBadge", () => {
  it("renders the active status with green classes", () => {
    render(<PipelineStatusBadge status="active" />);
    const badge = screen.getByText("Active");
    expect(badge).toHaveAttribute("data-status", "active");
    expect(badge).toHaveClass("text-green-400");
  });

  it("renders deprecated with warning styling", () => {
    render(<PipelineStatusBadge status="deprecated" />);
    expect(screen.getByText("Deprecated")).toHaveClass("text-yellow-400");
  });

  it("renders archived with muted styling", () => {
    render(<PipelineStatusBadge status="archived" />);
    expect(screen.getByText("Archived")).toHaveAttribute("data-status", "archived");
  });
});
