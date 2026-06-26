"""Shared pytest fixtures for autorag-server tests."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from sqlalchemy.ext.asyncio import AsyncSession

# Set required env vars before any app module is imported.
# Settings validates DATABASE_URL and JWT_SECRET_KEY at class construction time.
# Using setdefault: real values in the environment always win.
os.environ.setdefault(
    "DATABASE_URL",
    "postgresql+asyncpg://test:test@localhost:5432/autorag_test",
)
os.environ.setdefault(
    "JWT_SECRET_KEY",
    "test-jwt-secret-key-minimum-32-characters-for-testing-only",
)

from app.db.session import AsyncSessionLocal  # noqa: E402
from app.main import app  # noqa: E402
from app.schemas.document import ParsedPage  # noqa: E402

# ──────────────────────────────────────────────────────────────
# Embedders (mock + real)
# ──────────────────────────────────────────────────────────────


class MockEmbedder:
    """Deterministic mock embedder — returns unique 768-dim vectors per text.

    Satisfies the Embedder Protocol: async def embed(text: str, x_trace_id: str).
    Seed is derived from text content so identical sentences get identical vectors —
    this allows the cosine similarity logic in chunkers to behave deterministically in tests.
    """

    async def embed(self, text: str, x_trace_id: str) -> list[float]:
        seed = abs(hash(text)) % 1000
        base = seed / 1000.0 + 0.01
        return [base] * 768


class RealEmbedder:
    """
    Self-contained EURI embedding client — no project-level dependencies.

    Uses EURI_API_KEY, EURI_BASE_URL, EURI_EMBEDDING_MODEL from environment.
    EURI endpoint is OpenAI-compatible: POST {base}/embeddings
    Satisfies the Embedder Protocol: async def embed(text: str, x_trace_id: str).
    """

    def __init__(self) -> None:
        self._api_key = os.environ["EURI_API_KEY"]
        base_url = os.environ.get("EURI_BASE_URL", "https://api.euron.one/api/v1/euri")
        self._url = f"{base_url.rstrip('/')}/embeddings"
        self._model = os.environ.get("EURI_EMBEDDING_MODEL", "gemini-embedding-2")

    async def embed(self, text: str, x_trace_id: str) -> list[float]:
        """Embed a single text via EURI OpenAI-compatible embeddings endpoint."""
        import httpx as _httpx

        async with _httpx.AsyncClient(timeout=30.0) as client:
            response = await client.post(
                self._url,
                json={"input": [text], "model": self._model},
                headers={
                    "Authorization": f"Bearer {self._api_key}",
                    "Content-Type": "application/json",
                },
            )
        response.raise_for_status()
        body: dict[str, Any] = response.json()
        data: list[dict[str, Any]] = body["data"]
        return data[0]["embedding"]


@pytest.fixture(scope="session")
def embedder() -> MockEmbedder | RealEmbedder:
    """
    Returns MockEmbedder by default.
    Set USE_REAL_EMBEDDINGS=1 to use real EURI API calls.

    Usage:
        uv run pytest -q                                  # mock (default)
        USE_REAL_EMBEDDINGS=1 uv run pytest -q            # real EURI API
    """
    if os.getenv("USE_REAL_EMBEDDINGS") == "1":
        yield RealEmbedder()
    else:
        yield MockEmbedder()


# ──────────────────────────────────────────────────────────────
# Test data fixtures
# ──────────────────────────────────────────────────────────────


@pytest.fixture(scope="session")
def sample_page() -> ParsedPage:
    """Load the synthetic sample document fixture."""
    path = Path(__file__).parent / "fixtures" / "sample_document.txt"
    return ParsedPage(
        page_number=1,
        content=path.read_text(),
        source_uri="s3://test-bucket/sample-doc.pdf",
    )


# ──────────────────────────────────────────────────────────────
# HTTP client fixtures
# ──────────────────────────────────────────────────────────────


@pytest_asyncio.fixture
async def client() -> AsyncClient:
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as ac:
        yield ac


@pytest_asyncio.fixture
async def db_session() -> AsyncSession:
    """Real Supabase PostgreSQL session — rolls back after each test (Rule 80)."""
    async with AsyncSessionLocal() as session:
        yield session
        await session.rollback()
