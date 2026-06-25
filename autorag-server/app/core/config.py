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
    ]

    # ─────────────────────────────────────────────────────────────
    # Database
    # ─────────────────────────────────────────────────────────────

    database_url: str = Field(...)  # required — set DATABASE_URL in .env

    db_pool_size: int = 20
    db_max_overflow: int = 10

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

    # ─────────────────────────────────────────────────────────────
    # Authentication / Security
    # ─────────────────────────────────────────────────────────────

    jwt_secret_key: str = Field(
        ...
    )  # required — min 32 chars; set JWT_SECRET_KEY in .env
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
    # Cost Guardrail Budgets (Rule 86 §13 — loaded from env vars)
    # ─────────────────────────────────────────────────────────────

    max_query_cost_usd: float = 0.05        # per single query
    max_eval_cost_usd: float = 1.00         # per evaluation run
    max_pipeline_build_usd: float = 5.00    # per full pipeline build

    # ─────────────────────────────────────────────────────────────
    # Token Guardrail Limits (Rule 86 §9 — loaded from env vars)
    # ─────────────────────────────────────────────────────────────

    max_prompt_tokens: int = 32000
    max_completion_tokens: int = 4096
    max_context_tokens: int = 64000

    # ─────────────────────────────────────────────────────────────
    # LLM endpoint (EURI OpenAI-compatible gateway)
    # ─────────────────────────────────────────────────────────────

    llm_base_url: str = "https://api.euron.one/api/v1/euri"
    llm_primary_model: str = "gemini-2.0-flash"
    llm_fallback_model: str = "moonshot-v1-8k"
    llm_last_resort_model: str = "gemini-2.0-flash-lite"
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
