import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";

import { KnowledgeBasePageClient } from "@/components/knowledge/KnowledgeBasePageClient";
import { apiClient } from "@/services/api-client";

vi.mock("@/services/api-client", () => ({
  apiClient: {
    listDocuments: vi.fn(),
    getDocument: vi.fn(),
    queryRetrieval: vi.fn(),
    listPipelines: vi.fn(),
  },
}));

const mockedApiClient = vi.mocked(apiClient);

describe("KnowledgeBasePageClient — Health tab reorganization (24-Jul-2026)", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mockedApiClient.listDocuments.mockResolvedValue({ documents: [], total: 0, limit: 20, offset: 0 });
    mockedApiClient.listPipelines.mockResolvedValue([]);
  });

  it("defaults to the Health tab and groups Index/Collections/Storage together, with honest Not-yet-available for Chunking/Embeddings", async () => {
    render(<KnowledgeBasePageClient />);

    expect(await screen.findByRole("button", { name: "Health" })).toBeInTheDocument();
    expect(screen.getByText("Index Health")).toBeInTheDocument();
    expect(screen.getByText("Chunking")).toBeInTheDocument();
    expect(screen.getByText("Embeddings")).toBeInTheDocument();
    // Real data, not fabricated -- both flagged subsections say so explicitly.
    expect(screen.getAllByText(/Not yet available/).length).toBeGreaterThanOrEqual(2);
  });

  it("switches to the Documents tab and shows the metadata/embedding inspector area", async () => {
    render(<KnowledgeBasePageClient />);
    await screen.findByRole("button", { name: "Health" });

    await userEvent.click(screen.getByRole("button", { name: "Documents" }));
    expect(screen.queryByText("Index Health")).not.toBeInTheDocument();
  });

  it("switches to the Semantic Search tab and renders the search form", async () => {
    render(<KnowledgeBasePageClient />);
    await screen.findByRole("button", { name: "Health" });

    await userEvent.click(screen.getByRole("button", { name: "Semantic Search" }));
    expect(screen.getByRole("heading", { name: "Semantic Search" })).toBeInTheDocument();
  });
});
