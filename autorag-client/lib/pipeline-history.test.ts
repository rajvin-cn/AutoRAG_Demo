import { describe, expect, it } from "vitest";

import {
  diffConfigs,
  extractConfigView,
  sortVersionsDesc,
} from "@/lib/pipeline-history";
import { makePipelineVersion } from "@/test-utils/fixtures";

describe("sortVersionsDesc", () => {
  it("returns newest version first", () => {
    const versions = [
      makePipelineVersion({ version_number: 1 }),
      makePipelineVersion({ version_number: 3 }),
      makePipelineVersion({ version_number: 2 }),
    ];
    expect(sortVersionsDesc(versions).map((v) => v.version_number)).toEqual([3, 2, 1]);
  });

  it("breaks version ties by created_at (newest first) and does not mutate input", () => {
    const input = [
      makePipelineVersion({ version_number: 1, created_at: "2026-06-01T00:00:00Z" }),
      makePipelineVersion({ version_number: 1, created_at: "2026-06-05T00:00:00Z" }),
    ];
    const sorted = sortVersionsDesc(input);
    expect(sorted[0].created_at).toBe("2026-06-05T00:00:00Z");
    expect(input[0].created_at).toBe("2026-06-01T00:00:00Z"); // original order preserved
  });
});

describe("extractConfigView", () => {
  it("reads real config_snapshot fields, not fabricated defaults", () => {
    const view = extractConfigView(
      makePipelineVersion({
        chunk_strategy: "hierarchical",
        config_snapshot: {
          chunk_strategy: "hierarchical",
          embedding_model: "gemini-embedding-2",
          chunk_size: 400,
          child_chunk_size: 100,
          chunk_overlap: 50,
          retrieval_k: 8,
          retrieval_mode: "hybrid",
          hyde_enabled: false,
          reranker_enabled: true,
          rerank_top_k: 4,
          llm_provider: "groq",
          temperature: 0.2,
          max_tokens: 1024,
          prompt_template_version: "v2",
        },
      })
    );
    expect(view).toEqual({
      chunk_strategy: "hierarchical",
      embedding_model: "gemini-embedding-2",
      chunk_size: 400,
      child_chunk_size: 100,
      chunk_overlap: 50,
      retrieval_k: 8,
      retrieval_mode: "hybrid",
      hyde_enabled: false,
      reranker_enabled: true,
      rerank_top_k: 4,
      llm_provider: "groq",
      temperature: 0.2,
      max_tokens: 1024,
      prompt_template_version: "v2",
    });
  });

  it("falls back to the version's own chunk_strategy/embedding_model when config_snapshot is null", () => {
    const view = extractConfigView(
      makePipelineVersion({ chunk_strategy: "semantic", embedding_model: "gemini-embedding-2", config_snapshot: null })
    );
    expect(view.chunk_strategy).toBe("semantic");
    expect(view.embedding_model).toBe("gemini-embedding-2");
    expect(view.chunk_size).toBeNull();
  });

  it("never fabricates a value for a key absent from config_snapshot", () => {
    const view = extractConfigView(
      makePipelineVersion({ config_snapshot: { chunk_strategy: "semantic" } })
    );
    expect(view.retrieval_k).toBeNull();
    expect(view.rerank_top_k).toBeNull();
  });
});

describe("diffConfigs", () => {
  it("flags only the changed fields", () => {
    const a = extractConfigView(makePipelineVersion({ chunk_strategy: "semantic", config_snapshot: { chunk_strategy: "semantic" } }));
    const b = extractConfigView(makePipelineVersion({ chunk_strategy: "hierarchical", config_snapshot: { chunk_strategy: "hierarchical" } }));
    const rows = diffConfigs(a, b);

    const changed = rows.filter((r) => r.changed).map((r) => r.key);
    expect(changed).toEqual(["chunk_strategy"]);
    const row = rows.find((r) => r.key === "chunk_strategy");
    expect(row?.aValue).toBe("semantic");
    expect(row?.bValue).toBe("hierarchical");
  });

  it("reports no changes for identical configs", () => {
    const view = extractConfigView(makePipelineVersion());
    expect(diffConfigs(view, view).every((r) => !r.changed)).toBe(true);
  });

  it("formats a missing config field as an em dash, never a fabricated number", () => {
    const view = extractConfigView(makePipelineVersion({ config_snapshot: { chunk_strategy: "semantic" } }));
    const rows = diffConfigs(view, view);
    expect(rows.find((r) => r.key === "retrieval_k")?.aValue).toBe("—");
  });
});
