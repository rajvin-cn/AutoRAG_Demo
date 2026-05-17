# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# PLAN.md — AutoRAG Architect

High-level execution plan aligned with **`AutoRAG_PRD_v2_4.docx` (v2.4)** and **`CLAUDE.md`**. Detailed operational rosters and phase details live below.

**Project Rollout Start Date: 18-May-2026**

---

## 1. North Star

Deliver a **governed**, **highly observable**, **self-improving** platform where developers get **trustworthy, optimized** RAG retrieval pipelines optimized automatically via a closed-loop evaluation system (Unified Score $\ge 0.85$), with administrators retaining performance, cost, and safety control.

**Primary measurable wedge:** Time from raw document ingestion and hyperparameter comparison to optimized, production-deployed vector retrieval pipelines with zero hallucination regressions.

---

## 2. Strategic Pillars

| Pillar             | Outcome                                                                                                     |
| ------------------ | ----------------------------------------------------------------------------------------------------------- |
| **Trust & Safety** | Microsoft Presidio PII scanning, adversarial unanswerable test suites, zero-hallucination deployment gates. |
| **Correctness**    | Grounding evaluations, hybrid dense/keyword retrieval calibration, MRR and context precision tracking.      |
| **Operability**    | AWS-native ECS Fargate dashboards, Sentry triggers, automated target group weights rollback.                |
| **Reach**          | Interactive Next.js 14 Dashboard & Configurator panel, customized VS Code Productivity Extension.           |

---

## 3. Workstreams & Team Allocations (29 People / 10 Teams)

Detailed workstreams mapped to our **10 specialist developer teams** starting **18-May-2026**:

1. **VPC Infrastructure & Compute** — Ashish Singh (Lead) / Team 1. Focuses on AWS ECS Fargate cluster setup, IAM execution roles, and SQS/Celery worker orchestration.
2. **Advanced Agents & Graph State** — Dandothkar Manik Prabhu (Lead) / Team 4. Focuses on LangGraph state machine orchestration, typed state transitions, and Postgres checkpointing.
3. **Ingestion & Processing** — Vikash Kumar (Lead) / Team 5 & Santosh V (Lead) / Team 7. Focuses on Microsoft Presidio masking and document parsing (Unstructured/Docling).
4. **Vector Collections** — Sohail Sheikh (Lead) / Team 6 & Gopinadh Bapatla (Lead) / Team 8. Focuses on Qdrant collection isolation, parent/child hierarchical chunking, and Cohere reranker.
5. **Dashboard UI** — Saurabh Kumar (Lead) / Team 9. Focuses on Next.js 14 configurator interface, real-time agent mapping, and latency/cost charts.
6. **Platform Coordination** — Mahesh Kumar (Lead) / Team 10. Focuses on deployment quality gates and immutable audit log execution.

---

## 4. 7-Week Operational Phase Mapping

```
[Phase A: Weeks 1-3] ➡️ [Phase B: Weeks 4-5] ➡️ [Phase C: Weeks 6-7]
 Foundation & Runtime      Orchestration & Config      Hardening & Launch
```

### Phase A — Foundation & RAG Runtime (Weeks 1-3: 18-May to 07-Jun)

_Goal: 9 agent skeletons running as Python nodes; chunking configurations and 3-layer evaluation active._

- **Deliverables**: FastAPI backend setup, Presidio scanning active, semantic/parent-child chunking, Cohere reranking, RAGAS metrics + adversarial Q&A golden set.
- **Exit Gate**: `/evaluate` endpoint successfully returns Unified Score + RAGAS + Adversarial pass results.

### Phase B — LangGraph Orchestration & Config (Weeks 4-5: 08-Jun to 21-Jun)

_Goal: Migrate Celery task chains to LangGraph state machine with PostgreSQL checkpointing._

- **Deliverables**: Define graph nodes and conditional transitions, build the Next.js Configurator panel, implement Diagnoser failure classification and Improver hyperparameter tuning.
- **Exit Gate**: System auto-improves pipeline scores on golden datasets in a fully observable graph loop.

### Phase C — Production Hardening & Launch (Weeks 6-7: 22-Jun to 05-Jul)

_Goal: Golden dataset calibration, ECS Blue/Green target weight swaps, 99.9% SLO validation._

- **Deliverables**: 150 query calibration runs, AWS ECS production load testing, zero-downtime ALB rollback rule validations, launch AutoRAG v1.0.0.
- **Exit Gate**: AutoRAG live in AWS production with strict $\ge 0.85$ Unified Score barriers.

---

## 5. Dependencies & Sequencing Rules

1. **Ingestion & PII scanning** must be operational before repository indexing occurs.
2. **Qdrant collection isolation** (`autorag_{pipeline_id}_{version}`) must be verified before building hyperparameter variants.
3. **Unified Score evaluation** must pass ($\ge 0.85$) before ECS production deployment.
4. **ALB listener weight swaps** must be configured before enabling automated rollbacks.

---

## 6. Risk Register (Engineering-Facing)

| Risk                            | Mitigation                                                                  |
| ------------------------------- | --------------------------------------------------------------------------- |
| Synthetic evaluation bias       | Sample and index production-like query suites.                              |
| Out-of-bounds LLM cost growth   | Enforce per-workspace budgets, token limits, and local embedding fallbacks. |
| Agent retry state corruption    | Enforce strict typed Graph States using Pydantic validation models.         |
| Dimension collection mismatches | Mandate new Qdrant collection generation for any embedding modifications.   |

---

## 7. Definition of "MVP Done"

- Ingestion pipeline successfully parses PDFs, masks PII, and indexes chunks.
- The 9-agent LangGraph orchestration executes queries and outputs real-time streams.
- The 3-layer Evaluator returns a weight-based Unified Score and blocks deploys below 0.85.
- Next.js Dashboard displays live agent statuses, latency metrics, and configuration controls.
- Deployment rules dynamically swap target weights or execute rollbacks based on Sentry triggers.

---

## 8. 9-Agent Ownership Matrix

| Agent              | Primary Team Owner | Secondary Support |
| ------------------ | ------------------ | ----------------- |
| **Configurator**   | Team 9             | Team 10           |
| **Ingestion**      | Team 7             | Team 5            |
| **Query Rewriter** | Team 3             | Team 4            |
| **Builder**        | Team 5             | Team 6            |
| **Compressor**     | Team 8             | Team 3            |
| **Evaluator**      | Team 2             | Team 10           |
| **Observer**       | Team 10            | Team 1            |
| **Diagnoser**      | Team 4             | Team 2            |
| **Improver**       | Team 4             | Team 3            |
| **Deployer**       | Team 1             | Team 10           |

---

## Changelog

| Date       | Note                                                            |
| ---------- | --------------------------------------------------------------- |
| 2026-05-16 | Initial PLAN.md restructured to align with PRD v2.4 + CLAUDE.md |
