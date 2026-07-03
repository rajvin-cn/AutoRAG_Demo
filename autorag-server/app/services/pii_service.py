"""PII Detection and Masking Service — Platform-wide security contract.

Rule 70 + graph-state-governance Rule 6 enforcement:
   - Called BEFORE every LLM call, vector write, and GraphState write
   - Masks emails, phone numbers, tokens, passwords, AWS keys, Supabase keys
   - Returns masked string (never raises on any input)
   - Synchronous — safe for all callers (sync/async contexts)
   - Idempotent: mask_pii(mask_pii(text)) == mask_pii(text)

Usage (all agent nodes):
    from app.services.pii_service import mask_pii

    # Before LLM call or vector write:
    safe_text = mask_pii(raw_text)

    # Never log original unmasked text (Rule 70)
"""

import re
from typing import Final

logger = __import__('logging').getLogger(__name__)


# PII Patterns — (pattern, replacement, name, flags)
_PATTERNS: Final[list[tuple[str, str, str, int]]] = [
    # Email addresses -> [EMAIL]
    (r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Za-z]{2,7}\b', '[EMAIL]', 'email', 0),

    # Phone numbers: US format
    (r'\+?1?\s?(?:\(?\d{3}\)?|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}', '[PHONE]', 'phone_us', 0),
    # Phone numbers: international E.164 format (+XX-...) with 7-15 digits
    (r'\+\d{1,3}[-.\s]\d{1,5}[-.\s]\d{3,6}(?:[-.\s]\d{3,6})?', '[PHONE]', 'phone_intl', 0),

    # Bearer / access tokens (case-insensitive on the keyword)
    (r'\b(?:bearer|access[_-]?token)\s*[:\s]+([A-Za-z0-9._\-]{20,200})', '[TOKEN]', 'bearer_token', re.IGNORECASE),
    (r'\b[A-Za-z0-9._+-]{20,}:[A-Za-z0-9._+-]{20,}\b', '[TOKEN]', 'token_colon', 0),

    # Password fields -> [PASSWORD]
    (r'\b(?:password|passwd|pwd)\s*[=:\s]+\S+', '[PASSWORD]', 'password_field', re.IGNORECASE),

    # AWS Access Key ID (AKIA + 16 alphanumeric) -> [AWS_KEY]
    (r'\bAKIA[A-Z0-9]{16}\b', '[AWS_KEY]', 'aws_access_key', 0),

    # JWT / Supabase API Keys (eyJ prefix, base64url, 20+ chars) -> [SUPABASE_KEY]
    (r'eyJ[A-Za-z0-9_\-]{20,}(?:\.[A-Za-z0-9_\-]+)*', '[SUPABASE_KEY]', 'supabase_key', 0),

    # Generic secrets/keys (catch-all) -> [SECRET]
    (r'\b(?:secret|api[_-]?key|apikey|auth)\s*[=:\s]+["\']?([A-Za-z0-9_\-]{16,64})["\']?', '[SECRET]', 'generic_secret', re.IGNORECASE),
]

# Compiled patterns for efficiency (avoids recompilation on every call)
_COMPILATIONS: Final[list[tuple[re.Pattern, str]]] = [
    (re.compile(pat, flags), replacement)
    for pat, replacement, _, flags in _PATTERNS
]


def mask_pii(text: str) -> str:
    """Detect and mask all PII from text. Returns masked string. NEVER modifies input.

    Security Contract (Rule 70 + graph-state-governance Rule 6):
      - Called before: LLM calls, vector writes, GraphState writes
      - Masks: emails, phones, tokens, passwords, AWS keys, Supabase keys
      - Returns masked string — never raises on any input
      - Idempotent: mask_pii(mask_pii(x)) == mask_pii(x)
      - Synchronous — safe for all callers (sync/async contexts)
      - Never logs original text (PII violation)

    Args:
        text: Raw text that may contain PII

    Returns:
        str: Text with all detected PII replaced by masked placeholders

    Raises:
        Never — this function is idempotent and defensive against all inputs
    """
    if text is None:
        return ""
    if isinstance(text, bytes):
        text = text.decode("utf-8", errors="replace")
    if not isinstance(text, str):
        text = str(text)
    if not text:
        return ""

    result_text: str = text

    for compiled, replacement in _COMPILATIONS:
        result_text = compiled.sub(replacement, result_text)

    logger.debug("mask_pii: masking complete, result length=%d", len(result_text))

    return result_text


if __name__ == "__main__":
    # Local testing — never commit test data to repo
    TEST_CASES = [
        "Contact us at support@example.com or call +1-555-123-4567",
        "API Key: AKIAIOSFODNN7EXAMPLE and Secret: wJalrXUtnFEMI/K7MDENG/bPxRfiCYEXAMPLEKEY",
        "Supabase URL: https://uibqmwooekviwrqjwtji.supabase.co/api/v1/object-bucket/key?api=eyJ...",
        "Clean text with no PII to mask",
        "Multiple emails: user@company.com, admin@domain.org and phone +44-20-7946-0958",
    ]

    print("=== PII Masking Service — Local Testing ===\n")

    for test in TEST_CASES:
        masked = mask_pii(test)
        is_idempotent = mask_pii(masked) == masked
        status = "✓" if is_idempotent else "✗"
        print(f"{status} Input: {test}")
        print(f"  Output: {masked}")
        if not is_idempotent:
            print(f"  Re-masked: {mask_pii(masked)}")
        print()
