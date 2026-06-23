"""FastAPI dependency injection — shared across all routes."""

import uuid

from fastapi import Header


async def get_trace_id(x_trace_id: str = Header(default="")) -> str:
    """Extracts or generates X-Trace-ID for request correlation."""
    return x_trace_id or str(uuid.uuid4())


async def get_organization_id(x_organization_id: str = Header(...)) -> str:
    """Extracts organization_id from request header for multi-tenant scoping."""
    # TODO: validate against JWT / API key
    return x_organization_id
