"""Request/response schemas for evaluation endpoints."""
# TODO (Team 5): implement — Spec: .claude/specs/api-design.md § evaluation

from __future__ import annotations

from pydantic import BaseModel


class EvaluationRequest(BaseModel):
    """POST /api/v1/evaluate — body."""
    pipeline_id: str
    organization_id: str
    dataset_version: str      # e.g. "v1.0" — must be versioned


class ScoreResponse(BaseModel):
    """GET /api/v1/score/{run_id}."""
    run_id: str
    unified_score: float      # gate: >= 0.85 for deploy
    recall: float             # >= 0.85 required
    quality: float
    faithfulness: float       # < 0.5 = hard block
    latency_p95_ms: float     # < 3000 required
    cost_usd: float
    adversarial_passed: bool  # must be True — 10/10
    ragas_metrics: dict
    failure_taxonomy: list[str]
