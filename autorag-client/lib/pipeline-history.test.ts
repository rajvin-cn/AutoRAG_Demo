import { describe, expect, it } from "vitest";

import {
  compareVersions,
  diffConfigs,
  extractConfigView,
  parseVersion,
  sortVersionsDesc,
} from "@/lib/pipeline-history";
import { makePipeline } from "@/test-utils/fixtures";

describe("parseVersion / compareVersions", () => {
  it("parses dotted versions into numeric segments", () => {
    expect(parseVersion("1.10")).toEqual([1, 10]);
    expect(parseVersion("2")).toEqual([2]);
  });

  it("orders versions numerically, not lexically (1.10 > 1.9)", () => {
    expect(compareVersions("1.10", "1.9")).toBeGreaterThan(0);
    expect(compareVersions("1.0", "2.0")).toBeLessThan(0);
    expect(compareVersions("1.1", "1.1")).toBe(0);
  });
});

describe("sortVersionsDesc", () => {
  it("returns newest version first", () => {
    const versions = [
      makePipeline({ version: "1.0" }),
      makePipeline({ version: "2.0" }),
      makePipeline({ version: "1.10" }),
      makePipeline({ version: "1.9" }),
    ];
    expect(sortVersionsDesc(versions).map((v) => v.version)).toEqual(["2.0", "1.10", "1.9", "1.0"]);
  });

  it("breaks version ties by created_at (newest first) and does not mutate input", () => {
    const input = [
      makePipeline({ version: "1.0", created_at: "2026-06-01T00:00:00Z" }),
      makePipeline({ version: "1.0", created_at: "2026-06-05T00:00:00Z" }),
    ];
    const sorted = sortVersionsDesc(input);
    expect(sorted[0].created_at).toBe("2026-06-05T00:00:00Z");
    expect(input[0].created_at).toBe("2026-06-01T00:00:00Z"); // original order preserved
  });
});

describe("extractConfigView", () => {
  it("flattens retrieval_config + scoring_weights, filling defaults for missing keys", () => {
    const view = extractConfigView(
      makePipeline({
        chunk_strategy: "hierarchical",
        approval_mode: "hitl",
        retrieval_config: { dense_weight: 0.7, retrieval_k: 8 },
        scoring_weights: { recall: 0.3, quality: 0.4, faithfulness: 0.3 },
      }),
    );
    expect(view).toMatchObject({
      chunk_strategy: "hierarchical",
      approval_mode: "hitl",
      dense_weight: 0.7,
      hybrid_ratio: 0.5, // default
      reranker_enabled: true, // default
      retrieval_k: 8,
      weight_recall: 0.3,
    });
  });
});

describe("diffConfigs", () => {
  it("flags only the changed fields", () => {
    const a = extractConfigView(makePipeline({ chunk_strategy: "semantic", retrieval_config: { retrieval_k: 5 } }));
    const b = extractConfigView(makePipeline({ chunk_strategy: "semantic", retrieval_config: { retrieval_k: 8 } }));
    const rows = diffConfigs(a, b);

    const changed = rows.filter((r) => r.changed).map((r) => r.key);
    expect(changed).toEqual(["retrieval_k"]);
    const kRow = rows.find((r) => r.key === "retrieval_k");
    expect(kRow?.aValue).toBe("5");
    expect(kRow?.bValue).toBe("8");
  });

  it("reports no changes for identical configs", () => {
    const view = extractConfigView(makePipeline());
    expect(diffConfigs(view, view).every((r) => !r.changed)).toBe(true);
  });

  it("formats booleans and ratios readably", () => {
    const a = extractConfigView(makePipeline({ retrieval_config: { reranker_enabled: true, hybrid_ratio: 0.5 } }));
    const b = extractConfigView(makePipeline({ retrieval_config: { reranker_enabled: false, hybrid_ratio: 0.5 } }));
    const rows = diffConfigs(a, b);
    const rerank = rows.find((r) => r.key === "reranker_enabled");
    expect(rerank?.aValue).toBe("Enabled");
    expect(rerank?.bValue).toBe("Disabled");
    expect(rows.find((r) => r.key === "hybrid_ratio")?.aValue).toBe("0.50");
  });
});
