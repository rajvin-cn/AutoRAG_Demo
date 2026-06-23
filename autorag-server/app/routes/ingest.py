"""POST /api/v1/ingest — Upload docs → OCR → PII scan → chunk → Supabase Storage + Vector."""

from fastapi import APIRouter, Depends, File, UploadFile

from app.core.dependencies import get_trace_id

router = APIRouter(prefix="/api/v1/ingest", tags=["Ingestion"])


@router.post("")
async def ingest_documents(
    pipeline_id: str,
    files: list[UploadFile] = File(...),
    trace_id: str = Depends(get_trace_id),
) -> dict:
    """
    Accepts document uploads, runs OCR + PII masking, chunks, and indexes
    into Supabase Storage and Supabase Vector (autorag_{pipeline_id}_{version}).
    Owner: Team 2 (Ingestion Agent)
    Spec: .claude/specs/agents/01-ingestion.md
    """
    # TODO: PII mask → chunk → embed (Gemini Embedding 2) → upsert Supabase Vector
    raise NotImplementedError
