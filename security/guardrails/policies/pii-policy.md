# PII Detection & Masking Policy — AutoRAG v3.0

**Classification**: Internal — Security Governance
**Owner**: Team 8 (Compliance)
**Updated**: 05-Jul-2026

---

## Scope

This policy governs how Personally Identifiable Information (PII) is detected and masked in AutoRAG Architect. It applies to all data flows: user queries, document ingestion, LLM outputs, and LangGraph state objects.

---

## PII Categories Detected

| Category        | Pattern                              | Masked As      |
| --------------- | ------------------------------------ | -------------- |
| Email addresses | RFC 5322 format                      | `[EMAIL]`      |
| Phone numbers   | US formats (xxx-xxx-xxxx, etc.)      | `[PHONE]`      |
| SSN             | xxx-xx-xxxx                          | `[SSN]`        |
| Credit cards    | 13–16 digit sequences                | `[CREDIT_CARD]`|
| Street addresses| Standard US street format            | `[ADDRESS]`    |

Custom patterns can be added to `autorag-server/app/guardrails/input/pii_detector.py` by Team 8 only, following a security review.

---

## Mandatory Enforcement Points

PII masking is **mandatory** (cannot be disabled in dev, staging, or production) at:

1. **Ingestion boundary** — before any document chunk is written to Supabase Vector or Storage
2. **LLM dispatch** — before any user query or context is sent to Gemini Flash 3.5 / KiMi K2.6
3. **LangGraph state** — before any state object is persisted to the checkpoints table
4. **Audit log** — PII must never appear in `audit_log` event payloads

---

## Implementation

- **Runtime**: `autorag-server/app/guardrails/input/pii_detector.py` → `mask_pii()`
- **Integration**: All masking goes through `GuardrailPipeline.run_input_guards()`
- **Technology**: Custom regex-based detection (NOT Custom PII Detection & Masking Functions — v3.0 decision)
- **Logging**: Redaction count is logged at DEBUG; masked content is never logged
