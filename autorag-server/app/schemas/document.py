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
    """

    chunk_text: str = Field(..., description="Parsed text segment")
    token_count: int = Field(..., description="Number of tokens in chunk_text", ge=0)
    chunk_index: int = Field(..., description="0-based ordinal index of the chunk in the document", ge=0)
    page_number: int = Field(..., description="Source page number of the chunk", ge=1)
    source_uri: str = Field(..., description="Source document URI")
    chunk_strategy: Literal["semantic", "hierarchical", "late"] = Field(
        ..., description="The strategy used to chunk the document"
    )
    parent_chunk_id: str | None = Field(
        None, description="FK to parent chunk ID, required for hierarchical chunking"
    )
    chunk_embedding: list[float] | None = Field(
        None, description="Per-chunk embedding vector (late only)"
    )
    full_page_embedding: list[float] | None = Field(
        None, description="Full-page context embedding vector (late only)"
    )
