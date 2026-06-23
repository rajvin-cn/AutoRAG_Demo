"""Pydantic schemas for documents, parsing, and chunking results."""

from typing import Literal

from pydantic import BaseModel, Field


class ParsedPage(BaseModel):
    """
    Input schema produced by document parsers after PII masking.
    """

    page_number: int = Field(..., description="1-based page number from the PDF source", ge=1)
    content: str = Field(..., description="PII-masked raw text content of the page")
    source_uri: str = Field(..., description="URI location of the source document")


class ChunkResult(BaseModel):
    """
    Output schema returned by chunkers and stored in database/vector tables.

    Maps to document_chunks (chunk_id, chunk_text, token_count, chunk_index, metadata JSONB)
    and embeddings (chunk_embedding — populated by Builder agent D-12, not Ingestion).
    """

    chunk_id: str = Field(..., description="UUID v4 identifier — maps to document_chunks.id")
    chunk_text: str = Field(..., description="Parsed text segment")
    token_count: int = Field(..., description="Number of tokens in chunk_text", ge=0)
    chunk_index: int = Field(..., description="0-based ordinal index within the current page", ge=0)
    page_number: int = Field(..., description="Source page number of the chunk", ge=1)
    source_uri: str = Field(..., description="Source document URI")
    organization_id: str = Field(..., description="Tenant scoping — mandatory for all Supabase Vector writes")
    chunk_strategy: Literal["semantic", "hierarchical", "late"] = Field(
        ..., description="The strategy used to chunk the document"
    )
    parent_chunk_id: str | None = Field(
        None, description="chunk_id of the parent chunk — set by HierarchicalChunker only"
    )
    chunk_embedding: list[float] | None = Field(
        None, description="Per-chunk embedding vector — populated by Builder agent (D-12)"
    )
    full_page_embedding: list[float] | None = Field(
        None, description="Full-page context embedding vector — populated by Builder agent (D-12)"
    )
