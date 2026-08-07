# AutoRAG Architect — Guardrails Governance

*File created by Mahesh Kumar, Project Lead.*

**Owner**: Team 8 (Compliance / Security)
**Runtime implementation**: `autorag-server/app/guardrails/`
**Status**: v4.0 | **Updated**: 21-Jul-2026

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
| P0       | Hallucination scoring   | Yes (< 0.70, raised from 0.50, ADR-011) | `autorag-server/app/guardrails/output/hallucination_scorer.py` |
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
│   ├── hallucination-policy.md        ← Faithfulness hard block (< 0.70, raised from 0.50, ADR-011), adversarial gate
│   └── compliance-policy.md           ← Audit log, SOC2 readiness, data residency
└── test-datasets/
    ├── adversarial-qa.json            ← 10 unanswerable questions (hallucination gate)
    ├── jailbreak-prompts.json         ← DRAFT (03-Aug-2026) — pending Team 8 review, see note below
    └── injection-prompts.json         ← DRAFT (03-Aug-2026) — pending Team 8 review, see note below
```

> **Jailbreak/injection red-team dataset (added 03-Aug-2026):** Runtime jailbreak/injection
> detection (`autorag-server/app/guardrails/input/jailbreak_detector.py`, `prompt_injection.py`)
> is implemented and runs in production. A first-pass **DRAFT** red-team dataset now exists
> (`jailbreak-prompts.json`, `injection-prompts.json`) — built from well-known, publicly documented
> jailbreak/injection taxonomies (DAN/AIM/STAN personas, roleplay and hypothetical framing,
> encoding evasion, indirect/retrieval-borne injection, nested-quote smuggling), split into
> `regression` (patterns the current detector is designed to catch), `known_gap` (documented
> real-world techniques the current simple regex detector is expected to miss), `benign`
> (false-positive checks against unrelated queries), and `false_positive_gap` (corrected 07-Aug-2026 —
> a 4th real category both files actually use, e.g. `JB-013`/`JB-014`/`PI-013`: legitimate queries the
> current keyword-only detector is documented to incorrectly flag, found running the dataset for real
> on 03-Aug-2026). **This draft is explicitly not a substitute for dedicated security
> review** — it was authored by an AI session as a starting point, not reviewed or authored by
> Team 8. `adversarial_pass_rate >= 0.999` (raised from 1.0 on 30-Jul-2026,
> `.claude/adr/011-frozen-value-governance-update.md`) per `.claude/rules/ai-guardrails.md` Rule 8
> remains a separate, hallucination-focused metric measured against `adversarial-qa.json` — this
> draft does not satisfy that gate. Owned by Team 8 (Gopinadh Bapatla) for the dedicated security
> review this draft still requires.
