import { describe, expect, it } from "vitest";
import { render, screen, within } from "@testing-library/react";

import { VersionComparison } from "@/components/pipeline-history/VersionComparison";
import { makePipeline } from "@/test-utils/fixtures";

describe("VersionComparison", () => {
  it("prompts when fewer than two versions are selected", () => {
    render(<VersionComparison versionA={makePipeline()} versionB={null} />);
    expect(screen.getByText(/Select two versions/i)).toBeInTheDocument();
  });

  it("guards against comparing a version with itself", () => {
    const p = makePipeline();
    render(<VersionComparison versionA={p} versionB={p} />);
    expect(screen.getByText(/two different versions/i)).toBeInTheDocument();
  });

  it("highlights only the changed config rows", () => {
    const a = makePipeline({ version: "1.0", retrieval_config: { retrieval_k: 5 } });
    const b = makePipeline({ version: "1.1", retrieval_config: { retrieval_k: 9 } });
    render(<VersionComparison versionA={a} versionB={b} />);

    expect(screen.getByText(/1 field changed/i)).toBeInTheDocument();

    const kRow = screen.getByRole("rowheader", { name: "Retrieval K" }).closest("tr");
    expect(kRow).not.toBeNull();
    expect(within(kRow as HTMLElement).getByText("9")).toHaveClass("text-amber-400");
  });
});
