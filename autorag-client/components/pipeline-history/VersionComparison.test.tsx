import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { VersionComparison } from "@/components/pipeline-history/VersionComparison";
import { makePipelineVersion } from "@/test-utils/fixtures";

describe("VersionComparison", () => {
  it("prompts when fewer than two versions are selected", () => {
    render(<VersionComparison versionA={makePipelineVersion()} versionB={null} />);
    expect(screen.getByText(/Select two versions/i)).toBeInTheDocument();
  });

  it("guards against comparing a version with itself", () => {
    const v = makePipelineVersion();
    render(<VersionComparison versionA={v} versionB={v} />);
    expect(screen.getByText(/two different versions/i)).toBeInTheDocument();
  });

  it("highlights only the changed config rows", () => {
    const a = makePipelineVersion({
      version_number: 1,
      chunk_strategy: "semantic",
      config_snapshot: { chunk_strategy: "semantic" },
    });
    const b = makePipelineVersion({
      version_number: 2,
      chunk_strategy: "hierarchical",
      config_snapshot: { chunk_strategy: "hierarchical" },
    });
    render(<VersionComparison versionA={a} versionB={b} />);

    expect(screen.getByText(/1 field changed/i)).toBeInTheDocument();

    const strategyRow = screen.getByRole("rowheader", { name: "Chunk Strategy" }).closest("tr");
    expect(strategyRow).not.toBeNull();
    expect(within(strategyRow as HTMLElement).getByText("hierarchical")).toHaveClass("text-amber-400");
  });

  it("never shows a fabricated value for a field absent from config_snapshot", () => {
    const a = makePipelineVersion({ version_number: 1, config_snapshot: { chunk_strategy: "semantic" } });
    const b = makePipelineVersion({ version_number: 2, config_snapshot: { chunk_strategy: "semantic" } });
    render(<VersionComparison versionA={a} versionB={b} />);

    const kRow = screen.getByRole("rowheader", { name: "Retrieval K" }).closest("tr");
    expect(within(kRow as HTMLElement).getAllByText("—").length).toBeGreaterThan(0);
  });
});
