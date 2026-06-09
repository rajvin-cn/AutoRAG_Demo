"""Agent 1 — Ingestion node: parse docs, PII mask, chunk, upload Supabase Storage + Vector."""
# TODO (Team 2): implement — Spec: .claude/specs/agents/ingestion.md
# Must: custom PII mask BEFORE any write; use chunkers/; upload to Supabase Storage

from __future__ import annotations

from app.core.state import GraphState


async def ingestion_node(state: GraphState) -> GraphState:
    """Parse raw docs, apply PII masking, chunk, embed, upload to Supabase."""
    # Steps:
    # 1. Download doc from Supabase Storage (state["source_doc_id"])
    # 2. PII mask via guardrails/input/pii_detector.mask_pii()
    # 3. Chunk via chunkers/ (semantic | hierarchical | late)
    # 4. Embed via LLMService.embed()
    # 5. Upsert into autorag_{pipeline_id}_{version} table
    # 6. Return updated state with chunk_ids, source_uri
    raise NotImplementedError
