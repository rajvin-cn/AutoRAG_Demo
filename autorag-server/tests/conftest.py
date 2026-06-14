"""Shared pytest fixtures for autorag-server tests."""

from pathlib import Path

import pytest
import pytest_asyncio
from httpx import ASGITransport, AsyncClient

from app.main import app
from app.schemas.document import ParsedPage


@pytest.fixture(scope="session")
def sample_page() -> ParsedPage:
    """Load the synthetic sample document fixture."""
    path = Path(__file__).parent / "fixtures" / "sample_document.txt"
    return ParsedPage(
        page_number=1,
        content=path.read_text(),
        source_uri="s3://test-bucket/sample-doc.pdf",
    )


@pytest_asyncio.fixture
async def client() -> AsyncClient:
    async with AsyncClient(
        transport=ASGITransport(app=app),
        base_url="http://test",
    ) as ac:
        yield ac
