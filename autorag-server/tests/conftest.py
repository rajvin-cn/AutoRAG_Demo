"""Shared pytest fixtures for autorag-server tests."""

from __future__ import annotations

import os
from pathlib import Path
from typing import Any

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient
from httpx import Client as HttpxClient

from app.main import app
from app.schemas.document import ParsedPage

# ──────────────────────────────────────────────────────────────
# Embedders (mock + real)
# ──────────────────────────────────────────────────────────────


class MockEmbedder:
    """Deterministic mock embedder — returns unique 768-dim vectors per text."""

    def embed(self, texts: list[str]) -> list[list[float]]:
        vectors = []
        for i, text in enumerate(texts):
            seed = abs(hash(text)) % 1000
            base = (seed + i) / 1000.0 + 0.01
            vectors.append([base] * 768)
        return vectors


class RealEmbedder:
    """
    Self-contained EURI embedding client — no project-level dependencies.

    Uses EURI_API_KEY, EURI_BASE_URL, EURI_EMBEDDING_MODEL from environment.
    EURI endpoint is OpenAI-compatible: POST {base}/embeddings
    """

    def __init__(self) -> None:
        self._api_key = os.environ["EURI_API_KEY"]
        base_url = os.environ.get("EURI_BASE_URL", "https://api.euron.one/api/v1/euri")
        self._url = f"{base_url.rstrip('/')}/embeddings"
        self._model = os.environ.get("EURI_EMBEDDING_MODEL", "gemini-embedding-2")
        self._client: HttpxClient | None = None

    def embed(self, texts: list[str]) -> list[list[float]]:
        """Batch-embed texts via EURI OpenAI-compatible embeddings endpoint."""
        if self._client is None:
            self._client = HttpxClient(timeout=30.0)

        response = self._client.post(
            self._url,
            json={"input": texts, "model": self._model},
            headers={
                "Authorization": f"Bearer {self._api_key}",
                "Content-Type": "application/json",
            },
        )
        response.raise_for_status()
        body: dict[str, Any] = response.json()
        data: list[dict[str, Any]] = body["data"]
        data.sort(key=lambda d: d["index"])
        return [d["embedding"] for d in data]

    def close(self) -> None:
        if self._client is not None:
            self._client.close()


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
        real = RealEmbedder()
        yield real
        real.close()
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
