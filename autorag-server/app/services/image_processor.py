"""Image Processing Service — OCR via Gemini Flash vision.

Converts raw image bytes (PNG, JPEG) into text using Gemini's multimodal
capability. Called by DocumentParser when a PDF page has no text layer
(scanned documents, image-only pages).

Key constraints (Rule 86 + Rule 70):
- No cost calculation here; cost is owned by llm_service.py only.
- The caller is responsible for PII-masking the returned text before
  storing it anywhere. This service only extracts — it does not mask.
- No user input or document content is logged (PII safety).
"""

from __future__ import annotations

import logging
import time

import google.generativeai as genai

from app.core.config import settings

logger = logging.getLogger(__name__)

# Dedicated OCR model — uses the Google AI SDK directly (not the EURI gateway).
# gemini-1.5-flash is the stable multimodal model for vision tasks.
_OCR_MODEL = "models/gemini-1.5-flash"

_OCR_PROMPT = (
    "Extract all text visible in this image. "
    "Return only the extracted text, preserving paragraph and line structure. "
    "Do not add commentary, explanations, or formatting tags. "
    "If no text is visible, return an empty string."
)


def process_image_ocr(
    image_bytes: bytes, x_trace_id: str = ""
) -> tuple[str | None, dict]:
    """Extract text from image bytes via Gemini Flash vision.

    Args:
        image_bytes: Raw PNG or JPEG bytes (e.g., a rendered PDF page).
        x_trace_id: Propagated trace ID for structured logging (Rule 85).

    Returns:
        (text, metadata) where text is the extracted string or None on failure.
        metadata contains ocr_service, latency_ms, and success flag.

    Notes:
        The Gemini SDK call is synchronous. When calling from an async context
        (e.g., an agent node), wrap with asyncio.to_thread() — same pattern
        as EmbeddingService._embed().
    """
    if not image_bytes:
        return None, {"error": "empty image bytes", "ocr_service": "gemini-vision"}

    if not settings.gemini_api_key:
        logger.warning(
            "gemini_api_key not configured — OCR unavailable",
            extra={"x_trace_id": x_trace_id},
        )
        return None, {
            "error": "gemini_api_key not configured",
            "ocr_service": "gemini-vision",
            "success": False,
        }

    try:
        genai.configure(api_key=settings.gemini_api_key)
        model = genai.GenerativeModel(_OCR_MODEL)
        mime_type = _detect_mime(image_bytes)

        image_part = {
            "inline_data": {
                "data": image_bytes,
                "mime_type": mime_type,
            }
        }

        start = time.monotonic()
        response = model.generate_content([image_part, _OCR_PROMPT])
        latency_ms = int((time.monotonic() - start) * 1000)

        text = response.text.strip() if response.text else ""

        logger.info(
            "ocr_complete",
            extra={
                "x_trace_id": x_trace_id,
                "ocr_service": "gemini-vision",
                "char_count": len(text),
                "latency_ms": latency_ms,
            },
        )

        return (text if text else None), {
            "ocr_service": "gemini-vision",
            "model": _OCR_MODEL,
            "latency_ms": latency_ms,
            "success": bool(text),
        }

    except Exception as exc:
        logger.error(
            "ocr_failed",
            extra={"x_trace_id": x_trace_id, "error": str(exc)},
        )
        return None, {
            "error": str(exc),
            "ocr_service": "gemini-vision",
            "success": False,
        }


def _detect_mime(image_bytes: bytes) -> str:
    """Identify image type from magic bytes rather than file extension."""
    if image_bytes[:8] == b"\x89PNG\r\n\x1a\n":
        return "image/png"
    if image_bytes[:2] == b"\xff\xd8":
        return "image/jpeg"
    return "image/png"  # safe default — rendered PDF pages are always PNG
