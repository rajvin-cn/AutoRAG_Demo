"""Application configuration — loaded from environment variables at startup."""
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    # App
    app_version: str = "3.0.0"
    environment: str = "local"  # local | dev | staging | production

    # Supabase
    supabase_url: str = ""
    supabase_key: str = ""
    supabase_db_url: str = ""

    # Redis
    redis_url: str = "redis://localhost:6379"

    # LLM providers
    gemini_api_key: str = ""
    kimi_api_key: str = ""

    # Embeddings
    embedding_model: str = "gemini-embedding-2"
    embedding_dim: int = 768

    # Reranker
    cohere_api_key: str = ""

    # Observability
    sentry_dsn: str = ""

    # Security
    pii_masking_enabled: bool = True
    unified_score_gate: float = 0.85
    faithfulness_block_threshold: float = 0.5
    injection_confidence_block: float = 0.9
    retrieval_similarity_floor: float = 0.3
    retrieval_outlier_threshold: float = 0.4

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


settings = Settings()
