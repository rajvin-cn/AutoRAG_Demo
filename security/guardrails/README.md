# AutoRAG Architect — Guardrails Governance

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
│   ├── hallucination-policy.md        ← Faithfulness hard block (< 0.5), adversarial gate
│   └── compliance-policy.md           ← Audit log, SOC2 readiness, data residency
└── test-datasets/
    ├── adversarial-qa.json            ← 10 unanswerable questions (hallucination gate)
    ├── jailbreak-prompts.json         ← DRAFT (03-Aug-2026) — pending Team 8 review, see note below
    └── injection-prompts.json         ← DRAFT (03-Aug-2026) — pending Team 8 review, see note below
```

> **G-7, moved to Version 5 (03-Aug-2026, explicit user decision):** Runtime jailbreak/injection
> detection (`autorag-server/app/guardrails/input/jailbreak_detector.py`,
> `prompt_injection.py`) is implemented and runs in production. A first-pass **DRAFT** red-team
> dataset now exists (`jailbreak-prompts.json`, `injection-prompts.json`, 03-Aug-2026) — built from
> well-known, publicly documented jailbreak/injection taxonomies (DAN/AIM/STAN personas, roleplay
> and hypothetical framing, encoding evasion, indirect/retrieval-borne injection, nested-quote
> smuggling), split into `regression` (patterns the current detector is designed to catch),
> `known_gap` (documented real-world techniques the current simple regex detector is expected to
> miss), and `benign` (false-positive checks). **This draft is explicitly not a substitute for
> dedicated security review** — it was authored by an AI session as a starting point, not reviewed
> or authored by Team 8. `adversarial_pass_rate >= 0.999` (raised from 1.0 on 30-Jul-2026,
> `.claude/adr/011-frozen-value-governance-update.md`) per `.claude/rules/ai-guardrails.md` Rule 8
> remains a separate, hallucination-focused metric measured against `adversarial-qa.json` — this
> draft does not satisfy that gate. The full, enterprise-grade version of this work (10 attack
> categories: prompt injection, jailbreak, indirect/retrieval-borne injection, data exfiltration,
> citation fabrication, context override, SQL/HTML injection, PII extraction — run end-to-end
> through the live query path with a Pass/Fail security-score report) is tracked as **EPIC-10** in
> `.claude/docs/roadmap/VERSION_5_ROADMAP.md` §29, explicitly deferred to Version 5: "a full
> red-team benchmark is an advanced validation capability rather than a prerequisite for
> demonstrating the platform's core functionality" — the MVP's guardrails, PII masking,
> faithfulness evaluation, and adversarial safety checks are the core safety mechanisms; this is
> the natural next maturity step, not a blocker. Tracked as **task G-7** in `.claude/TASK_TRACKER.md`,
> owned by Team 8 (Gopinadh Bapatla), status `MOVED TO VERSION 5` (found during the 17-Jul-2026
> `security/` documentation audit).
