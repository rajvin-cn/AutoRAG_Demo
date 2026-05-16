# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️
## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---
# AutoRAG Engineering Provenance
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)
---

# CLAUDE.md — AutoRAG — AI Engineering Operating Instructions
Version: v2.4
Architecture Baseline: Architecture v1.1 + PRD v2.4
Last Updated: 16-May-2026

---

# 1. Project Identity

Project Name:
AutoRAG — Self-Improving RAG Platform with Autonomous Knowledge Compression

Project Type:
Enterprise AI Platform / Autonomous RAG Optimization System

Core Philosophy:
AutoRAG is a closed-loop autonomous platform that builds, evaluates, observes, diagnoses, improves, and deploys Retrieval-Augmented Generation (RAG) pipelines with minimal manual intervention.

The system MUST:
- Be modular
- Be stateless at agent level
- Be cloud portable
- Be evaluation-driven
- Be audit-safe
- Be observable
- Be rollback-safe
- Prefer retrieval optimization over prompt hacking

---

# 2. Authoritative Documents

ALL engineering decisions MUST align with:

1. AutoRAG_PRD_v2_4.docx
2. AutoRAG_Architecture_v1_1.docx

If implementation conflicts with these documents:
- PRD defines PRODUCT behavior
- Architecture document defines SYSTEM implementation
- Architecture decisions override temporary coding shortcuts

DO NOT invent architecture patterns outside these documents unless approved.

---

# 3. Core System Architecture

AutoRAG uses a:

- 5-layer architecture
- 9-agent LangGraph orchestration model
- FastAPI backend
- ECS Fargate deployment model
- Qdrant vector database
- PostgreSQL operational database
- Redis queue + checkpoint cache
- MLflow experiment tracking
- Next.js dashboard frontend

---

# 4. 9-Agent Architecture (MANDATORY)

The system contains EXACTLY these agents:

| Agent | Purpose |
|---|---|
| Ingestion Agent | Load, classify, chunk, PII scan |
| Query Rewriter Agent | Rewrite ambiguous queries |
| Builder Agent | Embedding + retrieval pipeline |
| Context Compressor Agent | Compress retrieved context |
| Evaluator Agent | Unified Score + RAGAS + adversarial |
| Observer Agent | Monitor trends and degradation |
| Diagnoser Agent | Failure classification |
| Improver Agent | Generate optimization variants |
| Deployer Agent | Deploy + rollback |

Future agents:
- Memory Agent (P2)
- Router Agent (P2)

DO NOT introduce undocumented agents without architecture approval.

---

# 5. LangGraph Rules

LangGraph is the orchestration layer.

MANDATORY:
- Every agent = LangGraph node
- Use explicit conditional edges
- Use checkpointing
- Use streaming updates
- Use typed graph state
- Use resumable execution

DO NOT:
- Build hidden orchestration logic
- Create implicit retries
- Use uncontrolled recursive graphs
- Pass mutable global state

LangGraph handles:
- State transitions
- Retry routing
- Conditional branching
- Failure recovery
- Progress streaming

Celery handles:
- Distributed execution
- Async task processing
- Queue management

---

# 6. Unified Score (CRITICAL)

The Unified Score is the PRIMARY deployment gate.

Formula:

Score =
0.25 × Retrieval
+ 0.35 × Quality
+ 0.25 × Faithfulness
− 0.10 × Latency
− 0.05 × Cost

DO NOT modify weights unless explicitly approved.

Thresholds:
- >= 0.85 → deploy eligible
- 0.70–0.84 → improve
- < 0.70 → blocked

---

# 7. 3-Layer Evaluation System

ALL evaluations MUST include:

## Layer 1 — Unified Score
Deployment gate

## Layer 2 — RAGAS
Metrics:
- Context Precision
- Context Recall
- Faithfulness
- Answer Relevancy

## Layer 3 — Adversarial Evaluation
- 10 unanswerable questions
- Any fabricated answer = hard failure

Judge reasoning MUST return:
- numeric score
- one-sentence explanation

---

# 8. Retrieval Architecture (MANDATORY)

Retrieval stack order:

1. Query Rewriter
2. Dense Retrieval
3. BM25 Hybrid Retrieval
4. Cross-Encoder Reranker
5. HyDE Retrieval (optional for complex queries)
6. Context Compressor

DO NOT bypass reranking unless explicitly disabled.

Preferred reranker:
- Cohere Rerank API

Fallback:
- BGE-Reranker local

---

# 9. Chunking Architecture

Supported chunking strategies:

## Semantic Chunking
Default for narrative documents

## Hierarchical Chunking
Required for long documents (>50 pages)

Structure:
- Parent: 1024 tokens
- Child: 128 tokens

## Late Chunking
Required for:
- legal
- financial
- cross-reference-heavy documents

DO NOT use fixed-size-only chunking in production.

---

# 10. Embedding Standards

Primary embedding:
- OpenAI text-embedding-3-large
- 1536 dimensions

Fallback:
- MiniLM-L6-v2
- 384 dimensions

IMPORTANT:
Dimension changes REQUIRE new Qdrant collections.

---

# 11. Qdrant Rules

Qdrant collection naming:

autorag_{pipeline_id}_{version}

Each pipeline version MUST have:
- isolated collection
- isolated embeddings
- rollback-safe separation

DO NOT:
- mutate live collections
- share collections between pipelines
- mix embedding dimensions

---

# 12. Database Rules

PostgreSQL is the system of record.

Critical tables:
- pipelines
- pipeline_runs
- evaluations
- experiments
- deployments
- audit_log
- query_logs
- agent_retries
- doc_relationships

audit_log is:
- INSERT ONLY
- IMMUTABLE
- NEVER UPDATE
- NEVER DELETE

---

# 13. Security Rules

MANDATORY SAFETY RULES:

1. Faithfulness < 0.5 blocks deploy
2. Adversarial fabrication blocks deploy
3. Model upgrades ALWAYS require Mandatory Gate
4. PII detection pauses ingestion
5. Local inference mode cannot recommend cloud models
6. Secrets NEVER stored in YAML
7. Secrets NEVER logged
8. Prompt outputs MUST use schema validation

Use:
- Presidio for PII detection
- AWS Secrets Manager for credentials

---

# 14. Deployment Rules

Phase 1 deployment target:
- AWS ECS Fargate

Container registry:
- AWS ECR

DO NOT:
- Start with Kubernetes
- Add operational K8s complexity in P1

Kubernetes/EKS:
- ONLY Phase 2 IF scaling bottleneck occurs

---

# 15. Observability Standards

Phase 1:
- CloudWatch Logs
- CloudWatch Metrics
- AWS X-Ray
- Sentry

Phase 2:
- Prometheus
- Grafana
- OpenTelemetry
- LangSmith/custom tracing

Every agent MUST emit:
- latency
- status
- retries
- provider used
- fallback status
- cost estimate

---

# 16. API Standards

Backend framework:
- FastAPI (Python 3.11)

Rules:
- Fully typed APIs
- Pydantic validation
- OpenAPI generation enabled
- Async-first design

Core endpoints:
- /ingest
- /query
- /evaluate
- /observe
- /diagnose
- /improve
- /deploy
- /rollback
- /configurator

---

# 17. Coding Standards

Python:
- Python 3.11
- Ruff
- MyPy
- Pytest

Rules:
- Strong typing mandatory
- Avoid massive classes
- Prefer composition over inheritance
- Business logic separated from transport layer
- Agent logic isolated
- Pure functions preferred

DO NOT:
- Hardcode prompts
- Hardcode model names
- Hardcode AWS resources
- Mix orchestration and business logic

---

# 18. Testing Requirements

Minimum coverage:
- Unified Score: 95%
- LangGraph orchestration: 90%
- Agents: 85%
- APIs: 80%

Required tests:
- Unit
- Integration
- End-to-end
- LangGraph traversal tests
- Retrieval tests
- Adversarial evaluation tests
- Rollback tests

---

# 19. CI/CD Rules

Pipeline stages:

1. Lint
2. Unit Tests
3. Integration Tests
4. Docker Build
5. ECR Push
6. ECS Staging Deploy
7. Smoke Test
8. Manual Approval
9. Production Deploy

Production deploy requires:
- human approval
- passing score gates
- healthy ECS tasks

---

# 20. Engineering Philosophy

AutoRAG is NOT:
- a chatbot wrapper
- a prompt playground
- a vector database demo
- a LangChain clone

AutoRAG IS:
- an autonomous RAG quality system
- a retrieval optimization platform
- an evaluation-first AI architecture
- a closed-loop improvement engine

Primary optimization priority:
1. Retrieval quality
2. Faithfulness
3. Evaluation reliability
4. Observability
5. Latency
6. Cost

---

# 21. Forbidden Anti-Patterns

NEVER:
- Skip evaluation
- Deploy without Unified Score
- Ignore adversarial failures
- Store state in memory across agents
- Use mutable shared globals
- Mix dev and production vector collections
- Bypass approval framework
- Directly modify production embeddings
- Add hidden retries
- Introduce silent fallbacks
- Hardcode cloud vendor assumptions

---

# 22. Preferred Development Workflow

Recommended implementation order:

Week 1:
Foundation + infrastructure

Week 2:
Ingestion + Builder + Retrieval

Week 3:
Evaluator + Observer + LangGraph

Week 4:
Diagnoser + Improver + Configurator

Week 5:
Dashboard + ECS staging

Week 6:
Testing + calibration

Week 7:
Production hardening + launch

---

# 23. Documentation Rules

Every major module MUST contain:
- purpose
- architecture notes
- input/output contracts
- failure modes
- retry behavior
- observability metrics

Every agent MUST document:
- LangGraph node inputs
- outputs
- state mutations
- conditional edges

---

# 24. AI Provider Policy

Primary providers:
- Anthropic Claude
- OpenAI

Fallbacks:
- GPT-4o
- Ollama local

DO NOT:
- tightly couple provider SDKs
- hardcode provider-specific behavior

Use provider abstraction layers.

---

# 25. Final Principle

The system exists to continuously improve RAG quality safely.

If forced to choose:
- choose correctness over speed
- choose observability over convenience
- choose rollback safety over automation
- choose retrieval quality over prompt complexity
- choose explicit orchestration over hidden magic

---

# 26. Project Navigation Links
- [plan.md](plan.md): 7-Week phased roadmap and 29-person team roles.
- [Memory.md](Memory.md): Architectural Decision Records (ADRs 01-12).
- [.claude/skills.md](.claude/skills.md): Capability Matrix & Ownership (29-person team).
- [.claude/skills/](.claude/skills/): Executable Engineering Playbooks (Prompts & Examples).

END OF FILE

