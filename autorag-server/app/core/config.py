"""Centralized application configuration for AutoRAG Architect."""

from functools import lru_cache
from pathlib import Path
from typing import Any, Literal

import yaml  # type: ignore[import-untyped]
from pydantic import Field, model_validator
from pydantic_settings import BaseSettings, SettingsConfigDict

_CONFIG_DIR = Path(__file__).parent.parent.parent / "config"


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # ─────────────────────────────────────────────────────────────
    # Pydantic Settings Configuration
    # ─────────────────────────────────────────────────────────────

    model_config = SettingsConfigDict(
        env_file=".env",
        env_file_encoding="utf-8",
        case_sensitive=False,
        extra="ignore",
    )

    # ─────────────────────────────────────────────────────────────
    # Application
    # ─────────────────────────────────────────────────────────────

    app_name: str = "AutoRAG Architect"
    app_version: str = "3.0.0"

    environment: Literal[
        "local",
        "development",
        "testing",
        "staging",
        "production",
    ] = "local"

    debug: bool = False

    api_v1_prefix: str = "/api/v1"

    # ─────────────────────────────────────────────────────────────
    # CORS
    # ─────────────────────────────────────────────────────────────

    allowed_origins: list[str] = [
        "http://localhost:3000",
        "http://localhost:3001",
    ]

    # ─────────────────────────────────────────────────────────────
    # Database
    # ─────────────────────────────────────────────────────────────

    database_url: str = Field(
        default=""
    )  # set DATABASE_URL in .env (docker-compose overrides)

    # 17-Jul-2026: lowered from 20/10 -- the shared dev Supabase project uses
    # a direct (non-pooled) connection with a low connection cap, and every
    # local `uv run uvicorn --reload` restart opens a fresh pool without
    # necessarily releasing the previous one cleanly (force-kills, crashes).
    # A handful of restarts across a dev session was enough to exhaust the
    # project's connection limit (asyncpg.exceptions.TooManyConnectionsError)
    # for every developer sharing it, not just the offending process.
    # staging/production should override via DB_POOL_SIZE / DB_MAX_OVERFLOW
    # env vars if they need larger pools (Rule 45 -- explicit per-environment
    # config, not code-branched defaults).
    db_pool_size: int = 5
    db_max_overflow: int = 2
    db_pool_timeout_seconds: int = 30  # fail fast instead of hanging on a full pool
    db_pool_recycle_seconds: int = 1800  # recycle before Supabase's own idle timeout

    # ─────────────────────────────────────────────────────────────
    # Supabase
    # ─────────────────────────────────────────────────────────────

    supabase_url: str = ""
    supabase_key: str = ""  # anon key — limited RLS-scoped access
    supabase_service_role_key: str = ""  # BACKEND ONLY — never log or expose
    supabase_db_url: str = ""  # direct DB connection (asyncpg)
    supabase_jwt_secret: str = ""  # for verifying Supabase-issued JWTs

    # ─────────────────────────────────────────────────────────────
    # Redis
    # ─────────────────────────────────────────────────────────────

    redis_url: str = "redis://localhost:6379"
    llm_cache_ttl_seconds: int = Field(3600, validation_alias="LLM_CACHE_TTL_SECONDS")
    # LLM response cache TTL: 3600s (1 hour) matches typical prompt/answer stability.
    # Evaluator adversarial set reuses the same 10 questions every run -- cache saves
    # ~10 full LLM calls per pipeline evaluation after the first run.

    # ─────────────────────────────────────────────────────────────
    # Authentication / Security
    # ─────────────────────────────────────────────────────────────

    jwt_secret_key: str = Field(
        "autorag-local-dev-secret-key-minimum-32-chars"
    )  # local dev default — override JWT_SECRET_KEY in .env for dev+
    jwt_algorithm: str = "HS256"
    access_token_expire_minutes: int = 60

    pii_masking_enabled: bool = True

    # ─────────────────────────────────────────────────────────────
    # AI Providers
    # ─────────────────────────────────────────────────────────────

    gemini_api_key: str = ""
    kimi_api_key: str = ""
    cohere_api_key: str = ""

    # ─────────────────────────────────────────────────────────────
    # Reranking -- Cohere Rerank v3 (primary) -> BGE-Reranker (fallback)
    # ─────────────────────────────────────────────────────────────

    cohere_rerank_model: str = "rerank-english-v3.0"
    bge_reranker_model: str = "BAAI/bge-reranker-base"

    # ─────────────────────────────────────────────────────────────
    # LLM endpoint (EURI OpenAI-compatible gateway)
    # ─────────────────────────────────────────────────────────────

    llm_base_url: str = "https://api.euron.one/api/v1/euri"
    # CORRECTED 17-Jul-2026: this default previously had a trailing /v1, which
    # returns 404 for /embeddings on EURI's real gateway (verified via direct
    # probe). All working .env files use the value without /v1 -- this default
    # only matters if LLM_BASE_URL is unset, but was wrong when it did apply.
    llm_primary_model: str = "gemini-flash-3.5"
    llm_fallback_model: str = "kimi-k2.6"
    llm_last_resort_model: str = "gemini-3.5"
    llm_timeout_seconds: float = 30.0
    llm_max_tokens: int = 2048

    # ─────────────────────────────────────────────────────────────
    # Embeddings
    # ─────────────────────────────────────────────────────────────

    embedding_model: str = "gemini-embedding-2"
    embedding_dim: int = 768  # FROZEN contract (docs/DB_SCHEMA.md) — never change
    embedding_batch_size: int = 100  # chunks per Gemini embed_content call (D-12)

    # ─────────────────────────────────────────────────────────────
    # Guardrails / Evaluation
    # ─────────────────────────────────────────────────────────────

    unified_score_gate: float = 0.85
    faithfulness_block_threshold: float = 0.5
    injection_confidence_block: float = 0.9

    retrieval_similarity_floor: float = 0.3
    retrieval_outlier_threshold: float = 0.4

    # ─────────────────────────────────────────────────────────────
    # Observability — Prometheus + Grafana + CloudWatch (approved stack)
    # ─────────────────────────────────────────────────────────────

    # Note: Sentry is NOT in the approved observability stack for this project.
    # Use Prometheus metrics + Grafana dashboards + CloudWatch logs instead.

    # ─────────────────────────────────────────────────────────────
    # Notifications — SendGrid (email) + Twilio / Wati (WhatsApp)
    # Required for HITL approval alerts in dev+
    # ─────────────────────────────────────────────────────────────

    sendgrid_api_key: str = ""
    twilio_account_sid: str = ""
    twilio_auth_token: str = ""
    twilio_from_number: str = ""

    # ─────────────────────────────────────────────────────────────
    # Experiment Tracking — MLflow
    # ─────────────────────────────────────────────────────────────

    mlflow_tracking_uri: str = "http://localhost:5000"
    mlflow_experiment_name: str = "autorag-experiments"

    # ─────────────────────────────────────────────────────────────
    # Logging & Metrics
    # ─────────────────────────────────────────────────────────────

    prometheus_enabled: bool = True
    prometheus_metrics_path: str = "/metrics"

    log_format: Literal["text", "json"] = "text"
    # text = human-readable (local/dev); json = structured (staging/production)

    log_level: Literal["DEBUG", "INFO", "WARNING", "ERROR"] = "DEBUG"

    # ─────────────────────────────────────────────────────────────
    # AWS — ECS Fargate + ALB Blue/Green deployment (Deployer agent)
    # Loaded from AWS Secrets Manager in staging/production; .env in dev/local
    # ─────────────────────────────────────────────────────────────

    aws_region: str = Field("ap-south-1", validation_alias="aws_region")
    ecs_cluster_name: str = Field("", validation_alias="ecs_cluster_name")
    ecs_service_name: str = Field("", validation_alias="ecs_service_name")
    ecr_repository_url: str = Field("", validation_alias="ecr_repository_url")
    alb_listener_arn: str = Field("", validation_alias="alb_listener_arn")
    alb_blue_target_group_arn: str = Field("", validation_alias="alb_blue_target_group_arn")
    alb_green_target_group_arn: str = Field("", validation_alias="alb_green_target_group_arn")

    # Canary window thresholds — Rule 90 (non-bypassable)
    canary_window_minutes: int = Field(10, validation_alias="canary_window_minutes")
    canary_error_rate_threshold: float = Field(0.01, validation_alias="canary_error_rate_threshold")
    canary_latency_p95_ms_threshold: int = Field(3000, validation_alias="canary_latency_p95_ms_threshold")
    canary_score_drop_threshold: float = Field(0.10, validation_alias="canary_score_drop_threshold")

    # ─────────────────────────────────────────────────────────────
    # Local Docker — only used by docker-compose (local env)
    # ─────────────────────────────────────────────────────────────

    grafana_password: str = (
        "admin"  # local Docker only — override via env in staging/prod
    )
    postgres_user: str = (
        "postgres"  # local Docker only — override via env in staging/prod
    )
    postgres_password: str = (
        "postgres"  # local Docker only — override via env in staging/prod
    )
    postgres_db: str = "autorag"  # local Docker only — override via env in staging/prod

    # ─────────────────────────────────────────────────────────────
    # Cost Budgets — Rule 86 (loaded per environment via env vars)
    # Default = production-safe strict values
    # ─────────────────────────────────────────────────────────────

    max_query_cost_usd: float = Field(0.01, validation_alias="max_query_cost_usd")
    max_eval_cost_usd: float = Field(0.60, validation_alias="max_eval_cost_usd")
    max_pipeline_build_usd: float = Field(
        2.00, validation_alias="max_pipeline_build_usd"
    )
    max_monthly_cost_increase_pct: float = Field(
        0.20, validation_alias="max_monthly_cost_increase_pct"
    )

    # ─────────────────────────────────────────────────────────────
    # Token Budgets — Rule 86 (env vars override token_budgets.yaml)
    # ─────────────────────────────────────────────────────────────

    max_prompt_tokens: int = Field(32000, validation_alias="max_prompt_tokens")
    max_completion_tokens: int = Field(4096, validation_alias="max_completion_tokens")
    max_context_tokens: int = Field(64000, validation_alias="max_context_tokens")

    # ─────────────────────────────────────────────────────────────
    # Provider Pricing — loaded from config/model_pricing.yaml at startup
    # Never hardcoded — update the YAML to change rates, no deploy needed
    # ─────────────────────────────────────────────────────────────

    model_pricing: dict[str, Any] = Field(default_factory=dict)

    @model_validator(mode="after")
    def _load_yaml_configs(self) -> "Settings":
        pricing_path = _CONFIG_DIR / "model_pricing.yaml"
        if not pricing_path.exists():
            raise ValueError(
                f"Required config not found: {pricing_path}. "
                "Cannot start without provider pricing — Rule 86."
            )
        with pricing_path.open() as f:
            self.model_pricing = yaml.safe_load(f).get("providers", {})
        return self

    # ─────────────────────────────────────────────────────────────
    # Computed Helpers
    # ─────────────────────────────────────────────────────────────

    @property
    def is_production(self) -> bool:
        return self.environment == "production"

    @property
    def is_local(self) -> bool:
        return self.environment == "local"


@lru_cache
def get_settings() -> Settings:
    """Cached settings instance."""
    return Settings()


settings = get_settings()
