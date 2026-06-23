"""
AutoRAG Architect — FastAPI Application Entry Point
Version: 3.0.0

Start with:
    uv run uvicorn app.main:app --reload

Production:
    uv run uvicorn app.main:app --host 0.0.0.0 --port 8000 --workers 4
"""

import uuid
from collections.abc import AsyncGenerator, Awaitable, Callable
from contextlib import asynccontextmanager
from typing import Any

from fastapi import FastAPI, HTTPException, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse
from prometheus_fastapi_instrumentator import Instrumentator
from pydantic import BaseModel
from starlette.responses import Response

from app.core.config import settings
from app.core.workflow import create_workflow_with_checkpointer
from app.routes.api import api_router

# ─────────────────────────────────────────────────────────────
# Startup Validation + LangGraph Checkpointer Init
# ─────────────────────────────────────────────────────────────


@asynccontextmanager
async def lifespan(app: FastAPI) -> AsyncGenerator[None, None]:
    _required = {
        "DATABASE_URL": settings.database_url,
        "SUPABASE_URL": settings.supabase_url,
        "GEMINI_API_KEY": settings.gemini_api_key,
    }
    missing = [k for k, v in _required.items() if not v]
    if missing and settings.environment != "local":
        raise RuntimeError(
            f"Missing required env vars: {', '.join(missing)}. "
            "Set them in .env or AWS Secrets Manager before starting."
        )

    # Wire AsyncPostgresSaver (falls back to MemorySaver if SUPABASE_DB_URL unset)
    async with create_workflow_with_checkpointer() as workflow:
        app.state.workflow = workflow
        yield


# ─────────────────────────────────────────────────────────────
# FastAPI Application
# ─────────────────────────────────────────────────────────────

app = FastAPI(
    title="🛡️ AutoRAG Architect",
    description=(
        "Production-grade autonomous RAG platform — "
        "9-agent LangGraph orchestration with enterprise guardrails."
    ),
    version=settings.app_version,
    docs_url="/docs",
    redoc_url="/redoc",
    lifespan=lifespan,
)

# ─────────────────────────────────────────────────────────────
# CORS Middleware
# ─────────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.allowed_origins,
    allow_credentials=True,
    allow_methods=["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allow_headers=["*"],
    expose_headers=["X-Trace-ID", "X-Request-ID"],
)

# ─────────────────────────────────────────────────────────────
# X-Trace-ID Middleware — echo or generate on every response
# ─────────────────────────────────────────────────────────────


@app.middleware("http")
async def trace_id_middleware(
    request: Request, call_next: Callable[[Request], Awaitable[Response]]
) -> Response:
    trace_id = request.headers.get("X-Trace-ID") or str(uuid.uuid4())
    response = await call_next(request)
    response.headers["X-Trace-ID"] = trace_id
    return response


# ─────────────────────────────────────────────────────────────
# Central API Router
# ─────────────────────────────────────────────────────────────

app.include_router(
    api_router,
    prefix=settings.api_v1_prefix,
)

# ─────────────────────────────────────────────────────────────
# Prometheus Metrics
# ─────────────────────────────────────────────────────────────

Instrumentator().instrument(app).expose(app)

# ─────────────────────────────────────────────────────────────
# Standard Response Wrapper
# ─────────────────────────────────────────────────────────────


def ok(data: object, request_id: str = "") -> dict[str, Any]:
    """Standard success response envelope."""

    return {
        "status": "ok",
        "data": data,
        "error": None,
        "request_id": request_id,
    }


# ─────────────────────────────────────────────────────────────
# Health Check
# ─────────────────────────────────────────────────────────────


@app.get(
    "/health",
    tags=["Operational"],
    summary="Container health probe",
)
async def health_check() -> dict[str, Any]:
    """
    Health endpoint for:
    - Docker
    - ECS
    - ALB
    - Kubernetes
    - monitoring systems
    """

    return ok(
        {
            "service": "autorag-server",
            "version": settings.app_version,
            "environment": settings.environment,
            "status": "healthy",
        }
    )


# ─────────────────────────────────────────────────────────────
# Placeholder Agent Endpoint
# ─────────────────────────────────────────────────────────────


class AgentQuery(BaseModel):
    query: str
    pipeline_id: str
    organization_id: str
    stream: bool = False


@app.post(
    "/api/v1/agent/query",
    tags=["Agent Execution"],
)
async def execute_agent_loop(
    payload: AgentQuery,
    request: Request,
) -> dict[str, Any]:
    """
    Placeholder endpoint for future LangGraph orchestration.
    """

    trace_id = request.headers.get("X-Trace-ID", "")

    if not payload.query.strip():
        raise HTTPException(
            status_code=400,
            detail="Query cannot be empty.",
        )

    return ok(
        {
            "query": payload.query,
            "pipeline_id": payload.pipeline_id,
            "organization_id": payload.organization_id,
            "unified_score": 0.88,
            "response": (f"[STUB] Query '{payload.query}' received."),
        },
        request_id=trace_id,
    )


# ─────────────────────────────────────────────────────────────
# Global Exception Handler
# ─────────────────────────────────────────────────────────────


@app.exception_handler(Exception)
async def global_exception_handler(
    request: Request,
    exc: Exception,
) -> JSONResponse:
    """
    Prevents internal stack traces from leaking externally.
    """

    trace_id = request.headers.get("X-Trace-ID", "")

    return JSONResponse(
        status_code=500,
        content={
            "status": "error",
            "data": None,
            "error": {
                "code": "INTERNAL_ERROR",
                "message": "An unexpected error occurred.",
            },
            "request_id": trace_id,
        },
    )


# ─────────────────────────────────────────────────────────────
# Development Entry Point
# ─────────────────────────────────────────────────────────────

if __name__ == "__main__":
    import uvicorn

    uvicorn.run(
        "app.main:app",
        host="0.0.0.0",
        port=8000,
        reload=True,
    )
