"""Shared utilities for services — table naming, ID validation."""

import re

_SAFE_ID_RE = re.compile(r"^[a-zA-Z0-9_\-\.]+$")


def validate_id(value: str, label: str) -> None:
    """Reject IDs that contain characters outside the safe allowlist (Rule 70)."""
    if not value or not _SAFE_ID_RE.match(value):
        raise ValueError(
            f"Invalid {label} '{value}' — only [a-zA-Z0-9_-] allowed"
        )


def table_name(pipeline_id: str, version: str) -> str:
    """Return the pgvector table name for a pipeline version.

    Convention: autorag_{pipeline_id}_{version} (frozen — never change without arch review)
    Hyphens and dots are replaced with underscores for a valid PostgreSQL identifier.
    """
    validate_id(pipeline_id, "pipeline_id")
    validate_id(version, "version")
    safe_id = pipeline_id.lower().replace("-", "_")
    safe_ver = version.lower().replace("-", "_").replace(".", "_")
    return f"autorag_{safe_id}_{safe_ver}"
