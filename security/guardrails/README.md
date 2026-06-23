# AutoRAG Architect — Guardrails Governance

**Owner**: Team 8 (Compliance / Security)
**Runtime implementation**: `autorag-server/app/guardrails/`
**Status**: v3.0 | **Updated**: 17-Jun-2026

---

## Purpose

This folder contains governance-facing content for AutoRAG's AI safety guardrails:
- Policy documents (for auditors, SOC2, enterprise clients)
- Red-team test datasets (jailbreak prompts, injection cases, adversarial Q&A)

**Runtime Python code lives in `autorag-server/app/guardrails/` — not here.**

---

## Guardrail Architecture

```
User Query
    ↓
[Layer 1 — Input Guardrails]
    PII masking → prompt injection detection → jailbreak detection
    ↓
[LangGraph Workflow]
    ↓
[Layer 2 — Retrieval Guardrails]
    Source validation → poisoning detection → vector anomaly checks
    ↓
[LLM Generation]
    ↓
[Layer 3 — Output Guardrails]
    PII re-masking → hallucination scoring → output moderation → citation validation
    ↓
Response to Client
```

---

## Priority Matrix

| Priority | Guardrail               | Hard Block? | Implementation                              |
| -------- | ----------------------- | ----------- | ------------------------------------------- |
| P0       | Prompt injection        | Yes (≥ 0.9) | `autorag-server/app/guardrails/input/prompt_injection.py` |
| P0       | PII masking             | Implicit    | `autorag-server/app/guardrails/input/pii_detector.py`     |
| P0       | Hallucination scoring   | Yes (< 0.5) | `autorag-server/app/guardrails/output/hallucination_scorer.py` |
| P1       | Retrieval poisoning     | Yes         | `autorag-server/app/guardrails/retrieval/poisoning_detector.py` |
| P1       | Jailbreak detection     | Yes (≥ 0.9) | `autorag-server/app/guardrails/input/jailbreak_detector.py` |
| P1       | Output moderation       | Yes         | `autorag-server/app/guardrails/output/moderation.py` |
| P2       | Citation validation     | No (alert)  | `autorag-server/app/guardrails/output/citation_validator.py` |
| P2       | Source validation       | No (filter) | `autorag-server/app/guardrails/retrieval/source_validator.py` |

---

## Folder Contents

```
security/guardrails/
├── README.md                          ← this file
├── policies/
│   ├── pii-policy.md                  ← PII detection, masking, enforcement points
│   ├── hallucination-policy.md        ← Faithfulness hard block (< 0.5), adversarial gate
│   └── compliance-policy.md           ← Audit log, SOC2 readiness, data residency
└── test-datasets/
    └── adversarial-qa.json            ← 10 unanswerable questions (hallucination gate)
```

> **Note (17-Jun-2026 audit):** `jailbreak-prompts.json` and `injection-prompts.json` are listed in the governance directory layout but not yet committed — these are Team 8 deliverables in Phase D. See task D-11 in TASK_TRACKER.md.
