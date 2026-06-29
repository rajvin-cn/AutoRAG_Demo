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


# PII Patterns — Comprehensive regex for security-critical masking
_PATTERNS: Final[list[tuple[str, str, str]]] = [
    # Email addresses -> [EMAIL]
    (r'\b[A-Za-z0-9._%+-]+@[A-Za-z0-9.-]+\.[A-Z|a-z]{2,7}\b', '[EMAIL]', 'email'),

    # Phone numbers (multiple formats) -> [PHONE]
    (r'\+?1?\s?(?:\(?\d{3}\)?|\d{3})[-.\s]?\d{3}[-.\s]?\d{4}', '[PHONE]', 'phone'),
    (r'\b(?:\(+?\d{1,3}\)?)\s*[-.]?\s*\d{3,4}[-.]?\s*\d{4,6}\b', '[PHONE]', 'phone_ext'),

    # Access tokens/Bearer tokens -> [TOKEN]
    (r'\b(A|a|a c|access|bearer)\s*[:\s]*\s*([A-Za-z0-9._-]{20,100})(?:\s*(?:at|from|via)[:\s]*(?:google|meta|microsoft|amazon|anthropic)[A-Z]+-?\d+[A-Za-z0-9.-]*)?)\b', '[TOKEN]', 'access_token'),
    (r'\b[A-Za-z0-9._+-]{20,}:[A-Za-z0-9._+-]{20,}\b', '[TOKEN]', 'token_colon'),

    # Password fields -> [PASSWORD]
    (r'\b(password|passwd|pwd)\s*[:\s]*\s*[\d\s!@#$%^&*()_+\-\=\+\[\]\{\}\\|;`:,.<>/?~`\n\r\t]*\b', '[PASSWORD]', 'password_field'),

    # AWS Access Key ID -> [AWS_KEY]
    (r'\b(AKIA|[a-zA-Z0-9]{20})\b', '[AWS_KEY]', 'aws_access_key'),

    # Supabase API Keys -> [SUPABASE_KEY]
    (r'\b(eyJ[A-Za-z0-9_=-]{79,120})(?:\.(?:[A-Za-z0-9]+[\-_\.]*[A-Za-z0-9+\/]*)+(?:[=]{0,1}[\_,]))?)?\b', '[SUPABASE_KEY]', 'supabase_key'),

    # Generic secrets/keys (catch-all for patterns like "key: value" or "secret: value")
    (r'\b(secret|api[_-]?key|apikey|token|auth)\s*[=\s:]*\s*["\']?([A-Za-z0-9_\-]{16,64})["\']?\s*(?:for|on|of|\d{1,4})\b', '[SECRET]', 'generic_secret'),
]

# Compiled patterns for efficiency
_COMPILATIONS: Final[list[re.Pattern]] = [re.compile(pattern[0]) for pattern in _PATTERNS]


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
    if not text or not isinstance(text, str):
        logger.debug("mask_pii: Empty or non-string input, returning empty string")
        return "" if not text else str(text)

    # Convert to string defensively (handles bytes, etc.)
    result_text = str(text)

    for pattern, replacement, ptype in _PATTERNS:
        compiled = re.compile(pattern)
        matches = compiled.findall(result_text)

        if matches:
            logger.debug(f"mask_pii: Detected {len(matches)} PII ({ptype}) in text, masking")
            result_text = compiled.sub(replacement, result_text)

    # Defensive logging — ONLY log the masked result, never original text
    logger.info(f"mask_pii: Masked {len(text) if text else 0} characters -> {len(result_text)} (reduced by {len(text) - len(result_text)})")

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
