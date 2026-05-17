# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# TEAM_ASSIGNMENTS.md — AutoRAG Architect

**Purpose:** Maps the 29-person specialist team to specific TASKS.md items.
**Rollout Start:** 18-May-2026
**Authority:** Mahesh Kumar (Team 10, Platform Lead)
**Reference:** `TASKS.md`, `PLAN.md`, `CLAUDE.md`

---

## Priority Legend

| Icon | Meaning                                               |
| ---- | ----------------------------------------------------- |
| 🔴   | Start immediately — P3 unblocks everything downstream |
| 🟠   | Start after P3 merges (Week 2)                        |
| 🟡   | Week 3–4 (after P5 + P6)                              |

---

## Team 10 — Mahesh Kumar (Platform Coordination)

_Quality gates, audit log, deployment oversight_

| Task                                                  | Phase | Priority    |
| ----------------------------------------------------- | ----- | ----------- |
| P3-4 · `audit_log` INSERT-ONLY constraint             | P3    | 🔴 Now      |
| P5-4 · Deploy eligibility gate (Unified Score ≥ 0.85) | P5    | 🟠 After P4 |
| P10-2 · Blue-Green ALB + p95 auto-rollback            | P10   | 🟡 Later    |
| P10-3 · Sentry scrubbing + load testing               | P10   | 🟡 Later    |

---

## Team 1 — Ashish Singh (VPC Infrastructure & Compute)

_ECS Fargate, IAM, SQS, Celery workers_

| Task                                  | Phase | Priority |
| ------------------------------------- | ----- | -------- |
| P3-2 · Alembic migrations bootstrap   | P3    | 🔴 Now   |
| P10-2 · Blue-Green ALB listener rules | P10   | 🟡 Later |

---

## Team 4 — Dandothkar Manik Prabhu (LangGraph State Machine)

_Graph orchestration, typed state, Postgres checkpointing_

| Task                                              | Phase | Priority    |
| ------------------------------------------------- | ----- | ----------- |
| P6-1 · LangGraph structure + Pydantic Graph State | P6    | 🟠 After P5 |
| P6-2 · PostgreSQL-backed checkpoint savers        | P6    | 🟠 After P5 |
| P6-3 · Explicit retry edges                       | P6    | 🟠 After P5 |
| P8-1 · Diagnoser Agent (5 failure types)          | P8    | 🟡 After P6 |
| P8-2 · Improver Agent (hyperparameter variants)   | P8    | 🟡 After P6 |

---

## Team 5 — Vikash Kumar (Ingestion & Processing)

_Document parsing pipeline, Qdrant collection builder_

| Task                                                                                | Phase | Priority    |
| ----------------------------------------------------------------------------------- | ----- | ----------- |
| P3-3 · Core SQL tables (`pipelines`, `pipeline_runs`, `evaluations`, `deployments`) | P3    | 🔴 Now      |
| P3-5 · Document parser (Unstructured/Docling) → S3                                  | P3    | 🔴 Now      |
| P4-3 · OpenAI `text-embedding-3-large` batch embeddings                             | P4    | 🟠 After P3 |

---

## Team 7 — Santosh V (PII Masking & Document Parsing)

_Presidio integration, document stream sanitization_

| Task                                              | Phase | Priority |
| ------------------------------------------------- | ----- | -------- |
| P3-6 · Microsoft Presidio PII scanning            | P3    | 🔴 Now   |
| P3-5 · Document parser support (alongside Team 5) | P3    | 🔴 Now   |

---

## Team 6 — Sohail Sheikh (Vector Collections)

_Qdrant client, collection isolation, chunking_

| Task                                                    | Phase | Priority                  |
| ------------------------------------------------------- | ----- | ------------------------- |
| P4-1 · Qdrant client wrapper + collection isolation     | P4    | 🔴 Now (parallel with P3) |
| P4-2 · Chunking adapters (Semantic, Hierarchical, Late) | P4    | 🔴 Now                    |
| P4-4 · Dense + BM25 hybrid search                       | P4    | 🟠 After P4-1             |

---

## Team 8 — Gopinadh Bapatla (Reranking & Retrieval)

_Cohere Rerank, parent/child chunking, context compression_

| Task                                                   | Phase | Priority      |
| ------------------------------------------------------ | ----- | ------------- |
| P4-2 · Hierarchical chunking (1024 parent / 128 child) | P4    | 🔴 Now        |
| P4-5 · Cohere Rerank API (fallback: BGE-Reranker)      | P4    | 🟠 After P4-1 |

---

## Team 2 — (Evaluation & Quality Metrics)

_RAGAS, Unified Score math, adversarial tests_

| Task                                                                   | Phase | Priority    |
| ---------------------------------------------------------------------- | ----- | ----------- |
| P5-1 · Unified Score formula (`0.25R + 0.35Q + 0.25F - 0.10L - 0.05C`) | P5    | 🟠 After P4 |
| P5-2 · RAGAS metrics (Faithfulness, Precision, Recall)                 | P5    | 🟠 After P4 |
| P5-3 · Adversarial Q&A suite (10 unanswerable questions)               | P5    | 🟠 After P4 |
| P10-1 · Golden dataset calibration (11 docs, 150 queries)              | P10   | 🟡 Later    |

---

## Team 3 — (Query Rewriter & Compressor)

_Query rewriting, context compression, MLflow logging_

| Task                                                  | Phase | Priority    |
| ----------------------------------------------------- | ----- | ----------- |
| P8-2 · Improver Agent support (hyperparameter tuning) | P8    | 🟡 After P6 |
| P8-3 · MLflow experiment logging                      | P8    | 🟡 After P6 |
| P9-3 · Outbound webhooks (HMAC + retries)             | P9    | 🟡 Later    |

---

## Team 9 — Saurabh Kumar (Dashboard UI)

_Next.js configurator panel, agent maps, charts_

| Task                                                               | Phase | Priority    |
| ------------------------------------------------------------------ | ----- | ----------- |
| P7-2 · Configurator panel (sliding controls, chunk size drag-drop) | P7    | 🟠 After P3 |
| P7-3 · Dashboard agent node maps + latency/cost charts             | P7    | 🟡 After P6 |
| P9-1 · SendGrid approval notifications                             | P9    | 🟡 Later    |
| P9-2 · Twilio WhatsApp warnings                                    | P9    | 🟡 Later    |

---

## Execution Timeline

```
WEEK 1 (18–24 May) — P3 Sprint
─────────────────────────────────────────────────────────
Team 1  → P3-2  Alembic migrations bootstrap
Team 5  → P3-3  Core SQL tables
Team 10 → P3-4  audit_log INSERT-ONLY
Team 5  → P3-5  Document parsers (+ Team 7 support)
Team 7  → P3-6  Presidio PII masking
Team 6  → P4-1  Qdrant client wrapper (parallel)
Team 8  → P4-2  Hierarchical chunking (parallel)

WEEK 2 (25–31 May) — P4 + P5 Sprint
─────────────────────────────────────────────────────────
Teams 6+8 → P4-3, P4-4, P4-5  Embeddings + hybrid search + reranking
Team 2    → P5-1, P5-2, P5-3  Unified Score + RAGAS + Adversarial
Team 10   → P5-4              Deploy eligibility gate
Team 9    → P7-2              Configurator panel (can start in parallel)

WEEK 3 (01–07 Jun) — P6 + P8 Sprint
─────────────────────────────────────────────────────────
Team 4    → P6-1, P6-2, P6-3  LangGraph state machine + checkpointing
Team 4    → P8-1, P8-2        Diagnoser + Improver agents
Team 3    → P8-3              MLflow telemetry

WEEK 4 (08–14 Jun) — P7 + P9 Sprint
─────────────────────────────────────────────────────────
Team 9    → P7-3  Full dashboard agent maps + charts
Teams 3+9 → P9   SendGrid, Twilio, webhooks

WEEKS 5–7 (15 Jun – 05 Jul) — P10 Hardening
─────────────────────────────────────────────────────────
Team 2    → P10-1  Golden dataset calibration
Team 10   → P10-2  Blue-Green deploy + ALB rollback
Team 10   → P10-3  Sentry + load testing → Production launch
```

---

## Dependency Rules (Non-Negotiable)

1. P3 must merge before P4, P5, P6, P8 can start.
2. P4 must merge before P5 evaluation stack runs on real data.
3. P5 + P6 must merge before P8 Diagnoser/Improver agents.
4. Unified Score ≥ 0.85 is a hard gate — no exceptions for production deploy.
5. Every Qdrant collection must follow naming: `autorag_{pipeline_id}_{version}`.
6. PII masking (Presidio) must be verified active before any LLM call.

---

## Changelog

| Date       | Note                                                        |
| ---------- | ----------------------------------------------------------- |
| 2026-05-17 | Initial TEAM_ASSIGNMENTS.md created from TASKS.md + PLAN.md |
