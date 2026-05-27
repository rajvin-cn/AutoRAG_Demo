"""Centralized application configuration for AutoRAG Architect."""

from functools import lru_cache
from typing import Literal

from pydantic import Field
from pydantic_settings import BaseSettings, SettingsConfigDict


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

    database_url: str = Field(
        default="postgresql+asyncpg://postgres:postgres@localhost:5432/autorag"
    )

    db_pool_size: int = 20
    db_max_overflow: int = 10

    # ─────────────────────────────────────────────────────────────
    # Supabase
    # ─────────────────────────────────────────────────────────────

    supabase_url: str = ""
    supabase_key: str = ""
    supabase_db_url: str = ""

    # ─────────────────────────────────────────────────────────────
    # Redis
    # ─────────────────────────────────────────────────────────────

    redis_url: str = "redis://localhost:6379"

    # ─────────────────────────────────────────────────────────────
    # Authentication / Security
    # ─────────────────────────────────────────────────────────────

    jwt_secret_key: str = "CHANGE_ME"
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
    # Embeddings
    # ─────────────────────────────────────────────────────────────

    embedding_model: str = "gemini-embedding-2"
    embedding_dim: int = 768

    # ─────────────────────────────────────────────────────────────
    # Guardrails / Evaluation
    # ─────────────────────────────────────────────────────────────

    unified_score_gate: float = 0.85
    faithfulness_block_threshold: float = 0.5
    injection_confidence_block: float = 0.9

    retrieval_similarity_floor: float = 0.3
    retrieval_outlier_threshold: float = 0.4

    # ─────────────────────────────────────────────────────────────
    # Observability
    # ─────────────────────────────────────────────────────────────

    sentry_dsn: str = ""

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