"""Shared pytest fixtures for autorag-server tests."""

import pytest_asyncio
from httpx import ASGITransport, AsyncClient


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
