# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# MEMORY.md — AutoRAG Architect

**Purpose:** Durable, project-level facts and decisions agents and humans should **reuse without re-deriving**. Update intentionally when architecture or product contracts change.

**Authoritative pair:** `AutoRAG_PRD_v2_4.docx` (product _what_) + `CLAUDE.md` (engineering _how_).

---

## 1. Product Identity

| Field              | Value                                                                                                                                                                               |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| **Product**        | AutoRAG Architect                                                                                                                                                                   |
| **Elevator pitch** | Closed-loop autonomous platform that builds, evaluates, observes, diagnoses, improves, and deploys Retrieval-Augmented Generation (RAG) pipelines with minimal manual intervention. |
| **Wedge use case** | Self-improving RAG pipeline orchestration: document chunking ➡️ evaluation execution ➡️ optimization recommendations ➡️ safe deployments.                                           |
| **MVP Stack**      | **Python 3.11** (backend), **Next.js 14** (frontend), **TypeScript** (VS Code).                                                                                                     |

---

## 2. Agents (frozen names)

Nine core agents coordinated via **LangGraph**:

1. **Ingestion** — chunks, classifies, and masks PII in raw documents.
2. **Query Rewriter** — rewrites conceptual or ambiguous queries.
3. **Builder** — sets up the embedding indices and dense collections.
4. **Context Compressor** — compresses retrieved contexts to reduce LLM token count.
5. **Evaluator** — executes the 3-Layer Evaluation gate (Unified Score, RAGAS, Adversarial).
6. **Observer** — monitors retrieval drift, cost thresholds, and latency metrics.
7. **Diagnoser** — classifies and isolates retrieval failure modes.
8. **Improver** — generates alternative pipeline variants (hyperparameters).
9. **Deployer** — automates ECS container staging/production rollouts and rollbacks.

---

## 3. Feature IDs (PRD §8)

| ID     | Name                              | MVP? |
| ------ | --------------------------------- | ---- |
| **F1** | Ingestion & Chunking              | Yes  |
| **F2** | Multi-Route Retrieval             | Yes  |
| **F3** | 3-Layer Evaluation                | Yes  |
| **F4** | Closed-Loop Diagnoser & Improver  | Yes  |
| **F5** | Automated Configurator & Deployer | Yes  |

---

## 4. Non-functional targets (memory, not debate)

- **Latency (PRD):** P95 query routing path **< 300ms**; first useful streamed chunk **< 200ms**.
- **Quality (PRD):** Hard deployment gate: **Unified Score $\ge 0.85$**; compile success **$\ge 95\%$**; test pass **$\ge 85\%$**.
- **Uptime (PRD):** **99.5%** Phase 1; **99.9%** post-GA trajectory.
- **Tenant model:** Isolated Qdrant collections named `autorag_{pipeline_id}_{version}` to ensure strict deployment isolation.

---

## 5. Stack decisions (engineering)

| Concern           | Decision                                                                         |
| ----------------- | -------------------------------------------------------------------------------- |
| **Cloud**         | Amazon Web Services (AWS)                                                        |
| **API**           | FastAPI (Python 3.11)                                                            |
| **Orchestration** | LangGraph + Celery + ElastiCache Redis                                           |
| **Primary DB**    | RDS PostgreSQL (System of Record)                                                |
| **Vector DB**     | Qdrant Cluster (Private NLB)                                                     |
| **LLM**           | Anthropic Claude Sonnet (reasoning) + OpenAI (text-embedding-3-large embeddings) |
| **Web UI**        | Next.js 14 App Router (Dashboard & Configurator)                                 |
| **IDE**           | VS Code Extension (TypeScript)                                                   |
| **Auth**          | AWS Cognito-based JWT validation                                                 |
| **Telemetry**     | MLflow                                                                           |
| **Email**         | SendGrid                                                                         |
| **WhatsApp**      | Twilio WhatsApp Business API                                                     |

---

## 6. Risk Tiers (approvals)

- **Low**: Auto-eligible (UI visual styling, README updates, documentation).
- **Medium**: Configurator parameters adjustments (e.g. Unified Score $\ge 0.85$ is automatically approved; scores between $0.70$ and $0.84$ require manual signature).
- **High**: Architect approval required (PostgreSQL DDL schema mutations, IAM execution policies, model provider integrations).
- **Human-only**: Never autonomous (production database deletion, AWS VPC subnet restructuring, AWS billing account modifications).

---

## 7. Outbound Webhook Events

- `repository.indexed` — Ingestion Agent completes indexing.
- `workflow.requires_approval` — Pipeline evaluation falls in the medium risk tier.
- `workflow.completed` — Pipeline successfully deployed to production.
- `cost.threshold_exceeded` — LLM query spend exceeds budget rules.
- `agent.health_degraded` — Sentry exception triggers or p95 latency spike detected.

---

## 8. Guardrails Layers (6 Layers)

1. **Ingestion**: PII Presidio scan.
2. **Input**: Prompt injection filtering.
3. **Retrieval**: Dense collection isolation.
4. **Tool Execution**: Celery container sandbox bounds.
5. **Output**: JSON schema validation.
6. **Monitoring**: Continuous CloudWatch/Sentry error checks.

---

## 9. Detailed Architectural Decision Records & Learnings

### ADR 01: LangGraph Orchestration

- CENTRALIZED STATE: All transitions must use the typed Pydantic Graph State.
- RETRY ROUTING: Implicit retries inside graph nodes created inconsistent states. Retries must be modeled as explicit graph transitions or Celery task retry configurations.

### ADR 02: ECS Fargate Over Kubernetes

- Reduced operational overhead for Phase 1. Scalability limits will trigger EKS migration only if compute/memory saturation occurs.

### ADR 03: Qdrant Isolation

- Mutating active collections in production is forbidden. Every version must spin up an isolated, standalone collection (`autorag_{pipeline_id}_{version}`) to guarantee safe rollbacks.

### ADR 04: Immutable Security Audit Log

- **RULE**: The `audit_log` PostgreSQL table is **INSERT ONLY**. Deletes, truncations, and updates are strictly disabled at the database level.

### ADR 05: Chunking & Reranking

- Semantic, Hierarchical (1024 parent / 128 child), and Late chunking preferred over fixed-size. Reranking (Cohere Rerank) is mandatory.

---

## Changelog

| Date       | Note                                                              |
| ---------- | ----------------------------------------------------------------- |
| 2026-05-16 | Initial MEMORY.md restructured to align with PRD v2.4 + CLAUDE.md |
