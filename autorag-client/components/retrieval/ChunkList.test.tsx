import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";

import { ChunkList } from "@/components/retrieval/ChunkList";
import type { RetrievedChunk } from "@/types";

function makeChunk(overrides: Partial<RetrievedChunk> = {}): RetrievedChunk {
  return {
    chunk_id: "chunk-001",
    source_uri: "docs/manual.pdf",
    similarity_score: 0.91,
    chunk_strategy: "semantic",
    text: "AutoRAG Architect uses a 4-stage retrieval pipeline.",
    metadata: {},
    ...overrides,
  };
}

describe("ChunkList", () => {
  it("renders empty state when chunks array is empty", () => {
    render(<ChunkList chunks={[]} />);
    expect(screen.getByText("No chunks retrieved")).toBeInTheDocument();
  });

  it("renders skeleton placeholders while loading", () => {
    render(<ChunkList chunks={[]} isLoading />);
    expect(
      screen.getByLabelText("Loading retrieved chunks"),
    ).toBeInTheDocument();
    expect(screen.queryByText("No chunks retrieved")).not.toBeInTheDocument();
  });

  it("renders all chunks when provided", () => {
    const chunks = [
      makeChunk({ chunk_id: "c1", source_uri: "doc1.pdf", similarity_score: 0.92 }),
      makeChunk({ chunk_id: "c2", source_uri: "doc2.pdf", similarity_score: 0.78 }),
      makeChunk({ chunk_id: "c3", source_uri: "doc3.pdf", similarity_score: 0.61 }),
    ];
    render(<ChunkList chunks={chunks} />);
    expect(screen.getByText("doc1.pdf")).toBeInTheDocument();
    expect(screen.getByText("doc2.pdf")).toBeInTheDocument();
    expect(screen.getByText("doc3.pdf")).toBeInTheDocument();
  });

  it("applies green score colour for score >= 0.85 (deploy-eligible)", () => {
    render(<ChunkList chunks={[makeChunk({ similarity_score: 0.91 })]} />);
    const score = screen.getByText("0.91");
    expect(score.className).toMatch(/text-green-400/);
  });

  it("applies amber score colour for score in HITL band (0.70–0.84)", () => {
    render(<ChunkList chunks={[makeChunk({ similarity_score: 0.75 })]} />);
    const score = screen.getByText("0.75");
    expect(score.className).toMatch(/text-yellow-400/);
  });

  it("applies red score colour for score below retry threshold (<0.70)", () => {
    render(<ChunkList chunks={[makeChunk({ similarity_score: 0.55 })]} />);
    const score = screen.getByText("0.55");
    expect(score.className).toMatch(/text-red-400/);
  });

  it("displays chunk_strategy badge for each chunk", () => {
    render(<ChunkList chunks={[makeChunk({ chunk_strategy: "hierarchical" })]} />);
    expect(screen.getByText("hierarchical")).toBeInTheDocument();
  });

  it("renders rank numbers starting at 1", () => {
    const chunks = [
      makeChunk({ chunk_id: "c1" }),
      makeChunk({ chunk_id: "c2" }),
    ];
    render(<ChunkList chunks={chunks} />);
    expect(screen.getByLabelText("Chunk rank 1")).toBeInTheDocument();
    expect(screen.getByLabelText("Chunk rank 2")).toBeInTheDocument();
  });
});
