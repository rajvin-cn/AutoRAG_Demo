"""Central API router aggregation."""

from fastapi import APIRouter

from app.routes import (
    audit_log,
    configurator,
    deploy,
    evaluate,
    experiments,
    ingest,
    pipelines,
    query,
)

api_router = APIRouter()

# ─────────────────────────────────────────────────────────────
# Core Platform Routes
# ─────────────────────────────────────────────────────────────

api_router.include_router(
    pipelines.router,
    prefix="/pipelines",
    tags=["Pipelines"],
)

api_router.include_router(
    evaluate.router,
    prefix="/evaluate",
    tags=["Evaluation"],
)

api_router.include_router(
    experiments.router,
    prefix="/experiments",
    tags=["Experiments"],
)

api_router.include_router(
    audit_log.router,
    prefix="/audit-log",
    tags=["Audit Log"],
)

# ─────────────────────────────────────────────────────────────
# AI Platform Routes
# ─────────────────────────────────────────────────────────────

api_router.include_router(
    configurator.router,
    prefix="/configurator",
    tags=["Configurator"],
)

api_router.include_router(
    ingest.router,
    prefix="/ingest",
    tags=["Ingestion"],
)

api_router.include_router(
    query.router,
    prefix="/query",
    tags=["Query"],
)

# ─────────────────────────────────────────────────────────────
# Deployment Routes
# ─────────────────────────────────────────────────────────────

api_router.include_router(
    deploy.router,
    prefix="/deploy",
    tags=["Deployment"],
)