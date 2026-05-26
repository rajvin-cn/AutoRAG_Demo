"""
PII Detection & Masking — AutoRAG v3.0
Custom implementation (NOT Presidio). Mandatory before any LLM call or Supabase write.

Usage:
    from app.guardrails.input.pii_detector import mask_pii

    clean_text = await mask_pii(raw_text, trace_id=x_trace_id)
"""
from __future__ import annotations

import re
import logging
from typing import TYPE_CHECKING

logger = logging.getLogger(__name__)

# PII pattern registry — extend here, never inline in business logic
_PII_PATTERNS: list[tuple[str, str]] = [
    # (pattern, replacement_label)
    (r"\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,}\b", "[EMAIL]"),
    (r"\b\d{3}[-.\s]?\d{3}[-.\s]?\d{4}\b", "[PHONE]"),
    (r"\b\d{3}-\d{2}-\d{4}\b", "[SSN]"),
    (r"\b(?:\d[ -]*?){13,16}\b", "[CREDIT_CARD]"),
    (r"\b\d{1,5}\s+\w+\s+(?:Street|St|Avenue|Ave|Road|Rd|Boulevard|Blvd)\b", "[ADDRESS]"),
]


async def mask_pii(text: str, trace_id: str) -> str:
    """
    Applies all registered PII patterns and replaces matches with labels.
    Logs the count of redactions (never the content) at DEBUG level.

    Args:
        text: Raw input text (user query, document chunk, LLM output).
        trace_id: X-Trace-ID for correlation — included in all log entries.

    Returns:
        Text with PII replaced by labels. Safe for LLM dispatch and Supabase writes.
    """
    redaction_count = 0
    result = text
    for pattern, label in _PII_PATTERNS:
        replaced, n = re.subn(pattern, label, result, flags=re.IGNORECASE)
        result = replaced
        redaction_count += n

    if redaction_count > 0:
        logger.debug(
            "PII masked",
            extra={"trace_id": trace_id, "redaction_count": redaction_count},
        )

    return result


async def contains_pii(text: str) -> bool:
    """Returns True if any registered PII pattern matches. Use for pre-flight checks."""
    for pattern, _ in _PII_PATTERNS:
        if re.search(pattern, text, flags=re.IGNORECASE):
            return True
    return False
