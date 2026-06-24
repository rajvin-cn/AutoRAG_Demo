"""Shared pytest fixtures for autorag-server tests."""
import os

import pytest_asyncio
from httpx import ASGITransport, AsyncClient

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


@pytest_asyncio.fixture
async def client() -> AsyncClient:
    # Lazy import — prevents settings validation at collection time for tests
    # that don't need the full FastAPI app (e.g. service unit/integration tests).
    from app.main import app  # noqa: PLC0415

    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as ac:
        yield ac
