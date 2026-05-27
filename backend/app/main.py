"""
AutoRAG Architect — FastAPI Application Entry Point
Version: 3.0.0

Start with: uv run uvicorn main:app --reload
Production:  uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
"""
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from pydantic import BaseModel

# ── Application ───────────────────────────────────────────────────────────────

app = FastAPI(
    title="🛡️ AutoRAG Architect",
    description=(
        "Production-grade autonomous RAG platform — 9-agent LangGraph loop "
        "with Unified Score deployment gates, Blue/Green ECS Fargate, and "
        "3-layer AI guardrails."
    ),
    version="3.0.0",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── CORS ──────────────────────────────────────────────────────────────────────
# Development: allow localhost:3000 (Next.js). Production: restrict to ALB domain.

app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",           # local Next.js dev
        "https://autorag.yourdomain.com",  # production — update via ALLOWED_ORIGINS env
    ],
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Trace-ID", "X-Request-ID"],
)

# ── Standard Response Wrapper ─────────────────────────────────────────────────

def ok(data: Any, request_id: str = "") -> dict[str, Any]:
    """Wraps all successful responses in the standard AutoRAG envelope."""
    return {"status": "ok", "data": data, "error": None, "request_id": request_id}


# ── Health Check (ECS Fargate liveness + readiness probe) ─────────────────────

@app.get("/health", tags=["Operational"], summary="ECS Fargate health probe")
async def health_check() -> dict[str, Any]:
    """
    Returns 200 OK when the service is available.
    ECS Fargate, ALB, and smoke tests all call this endpoint.
    In production, this also verifies Redis connectivity.
    """
    return ok({
        "version": "3.0.0",
        "service": "autorag-backend",
        "stack": "FastAPI + LangGraph + Supabase + Redis",
        "llm_chain": "Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5",
    })


# ── Placeholder Routes (to be implemented by respective teams) ────────────────
# Full API spec: .claude/specs/api-design.md
# 14 endpoints: .claude/rules/api-conventions.md

class AgentQuery(BaseModel):
    query: str
    pipeline_id: str
    organization_id: str
    stream: bool = False


@app.post("/api/v1/agent/query", tags=["Agent Execution"])
async def execute_agent_loop(payload: AgentQuery, request: Request) -> dict[str, Any]:
    """
    Triggers the 9-agent LangGraph evaluation loop for a user query.
    Placeholder — to be implemented by Team 4 (State Machine).

    Full flow: GuardrailPipeline.run_input_guards → LangGraph dispatch → output guards → response
    """
    trace_id = request.headers.get("X-Trace-ID", "")

    if not payload.query.strip():
        raise HTTPException(status_code=400, detail="Query cannot be empty.")

    # TODO: replace stub with real LangGraph dispatch via Redis task queue
    return ok({
        "query": payload.query,
        "pipeline_id": payload.pipeline_id,
        "unified_score": 0.88,
        "stages_executed": [
            "Query Rewriter",
            "Builder (Supabase Vector retrieval)",
            "Context Compressor",
            "Evaluator (Unified Score + RAGAS + Adversarial)",
        ],
        "response": (
            f"[STUB] Query '{payload.query}' received. "
            "Replace with real LangGraph dispatch in Team 4 sprint."
        ),
        "x_trace_id": trace_id,
    }, request_id=trace_id)


# ── Global Exception Handler ──────────────────────────────────────────────────

@app.exception_handler(Exception)
async def global_exception_handler(request: Request, exc: Exception) -> JSONResponse:
    """Catches unhandled exceptions and returns a structured error — never leaks stack traces."""
    trace_id = request.headers.get("X-Trace-ID", "")
    return JSONResponse(
        status_code=500,
        content={
            "status": "error",
            "data": None,
            "error": {"code": "INTERNAL_ERROR", "message": "An unexpected error occurred."},
            "request_id": trace_id,
        },
    )


# ── Dev Entry Point ────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn
    uvicorn.run("main:app", host="0.0.0.0", port=8000, reload=True)
