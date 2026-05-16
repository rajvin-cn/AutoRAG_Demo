# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️
## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---
# AutoRAG Engineering Provenance
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)
---

# Memory.md — AutoRAG Engineering Memory
Version: v2.4
Last Updated: 16-May-2026

---

# 1. Project Identity

Project:
AutoRAG — Self-Improving RAG Platform with Autonomous Knowledge Compression

Purpose:
Build an autonomous enterprise-grade RAG optimization platform capable of:
- evaluating retrieval quality
- diagnosing failures
- generating improvements
- safely deploying better pipelines

Primary Goal:
Continuously improve RAG quality using closed-loop evaluation and optimization.

Architecture Baseline:
- Architecture v1.1
- PRD v2.4

---

# 2. Foundational Engineering Principles

The system prioritizes:

1. Retrieval quality over prompt engineering
2. Evaluation reliability over speed
3. Explicit orchestration over hidden automation
4. Rollback safety over aggressive deployment
5. Observability over implementation convenience
6. Stateless agents over shared mutable state

These principles should not change without architecture review.

---

# 3. Core Architectural Decisions

## Decision: LangGraph as Orchestration Layer

Date:
16-May-2026

Reason:
Needed:
- conditional workflows
- resumable execution
- graph state management
- streaming updates
- checkpointing

Impact:
- every agent becomes a graph node
- orchestration logic centralized
- retry behavior explicit

Rule:
Do NOT create hidden orchestration outside LangGraph.

---

## Decision: ECS Fargate Instead of Kubernetes

Date:
16-May-2026

Reason:
- faster MVP delivery
- lower operational complexity
- smaller DevOps overhead
- easier onboarding

Tradeoff:
Less flexibility than Kubernetes.

Future:
Migrate to EKS only if scaling bottlenecks appear.

---

## Decision: Qdrant as Vector Database

Reason:
- high-performance ANN search
- metadata filtering
- lightweight operations
- easy local/cloud deployment

Rule:
Each embedding dimension requires separate collections.

Collection format:
autorag_{pipeline_id}_{version}

---

## Decision: PostgreSQL as System of Record

Reason:
Needed strong consistency for:
- deployments
- evaluations
- audit logs
- experiments
- rollback tracking

Rule:
Operational metadata must NOT live only in Redis or vector DB.

---

# 4. Multi-Agent System Learnings

## Agent Architecture Rule

Every agent must be:
- stateless
- retry-safe
- observable
- independently testable

Never:
- store mutable in-memory state
- depend on execution ordering assumptions
- hide retries internally

---

## Approved Agent List

Current approved agents:

1. Ingestion Agent
2. Query Rewriter Agent
3. Builder Agent
4. Context Compressor Agent
5. Evaluator Agent
6. Observer Agent
7. Diagnoser Agent
8. Improver Agent
9. Deployer Agent

Future:
- Memory Agent
- Router Agent

Do not introduce undocumented agents casually.

---

# 5. LangGraph Learnings

## Hidden Retries Caused State Corruption

Observation:
Implicit retries inside graph nodes created inconsistent checkpoint states.

Impact:
Duplicate transitions and replay issues occurred.

Rule:
Retries must be:
- explicit graph edges
OR
- Celery retry policies

Never both simultaneously for same operation.

---

## Typed Graph State Reduced Runtime Errors

Observation:
Untyped state caused:
- missing keys
- invalid transitions
- inconsistent outputs

Resolution:
All graph states must use typed Pydantic models.

Outcome:
Improved graph stability significantly.

---

## Checkpointing Is Mandatory

Without checkpointing:
- long evaluations failed irrecoverably
- agent recovery was difficult

Rule:
All long-running workflows must support:
- checkpoint restore
- resumable execution
- partial replay

---

# 6. Retrieval Engineering Learnings

## Fixed Chunking Performed Poorly

Problem:
Fixed-size chunking fragmented context in enterprise documents.

Impact:
- lower faithfulness
- reduced context recall
- hallucinations increased

Resolution:
Adopted:
- semantic chunking
- hierarchical chunking
- late chunking

Outcome:
Faithfulness and retrieval precision improved.

---

## Hierarchical Chunking Works Better for Large Docs

Best use cases:
- policies
- architecture docs
- legal documents
- financial reports

Standard:
- Parent chunk = 1024 tokens
- Child chunk = 128 tokens

---

## Hybrid Retrieval Improved Recall

Dense-only retrieval missed keyword-specific queries.

Adopted:
- dense retrieval
- BM25 hybrid search

Outcome:
Improved retrieval coverage.

---

## Reranking Became Mandatory

Observation:
Top-k retrieval without reranking reduced answer quality.

Approved approach:
- Cohere Rerank preferred
- BGE reranker fallback

Rule:
Never bypass reranking in production unless explicitly disabled.

---

## HyDE Helped Complex Queries

HyDE retrieval improved:
- vague enterprise queries
- conceptual queries
- multi-hop retrieval

Tradeoff:
Higher latency and token cost.

Rule:
Use selectively for difficult queries.

---

# 7. Evaluation Learnings

## Unified Score Is the Primary Deployment Gate

Formula:
Score = 0.25 × Retrieval + 0.35 × Quality + 0.25 × Faithfulness − 0.10 × Latency − 0.05 × Cost

Reason:
Single-number governance simplified deployment decisions.

Thresholds:
- >= 0.85 → deploy eligible
- 0.70–0.84 → improve
- < 0.70 → blocked

---

## RAGAS Alone Was Insufficient

Problem:
Good RAGAS scores still allowed hallucinations.

Resolution:
Added:
- adversarial evaluation
- unanswerable questions
- fabrication detection

Outcome:
Safer production behavior.

---

## Adversarial Evaluation Is Mandatory

Rule:
Every pipeline evaluation must include:
- 10 unanswerable questions minimum

If fabricated answers appear:
- deployment blocked immediately

---

## Human Calibration Remains Important

Observation:
Pure automated evaluation drifted from user expectations.

Rule:
Periodic human calibration required for:
- scoring validation
- metric weighting
- edge-case review

---

# 8. Infrastructure Learnings

## ECS Fargate Reduced Operational Friction

Benefits:
- faster deployment
- simplified autoscaling
- easier onboarding

Best suited for:
- MVP
- small platform teams
- rapid iteration

---

## Redis Is Only Temporary State

Redis approved for:
- Celery queues
- checkpoints
- short-lived caching

Never use Redis as:
- permanent system of record
- deployment history store

---

## MLflow Simplified Experiment Tracking

Used for:
- pipeline versions
- score tracking
- evaluation comparison
- rollback history

Important:
Link experiment IDs to deployment records.

---

# 9. Security Learnings

## Audit Log Must Remain Immutable

audit_log table is:
- INSERT ONLY
- NEVER UPDATE
- NEVER DELETE

Reason:
Compliance + rollback traceability.

---

## Secrets Must Never Be Hardcoded

Forbidden:
- secrets in YAML
- secrets in source code
- secrets in prompts
- secrets in logs

Approved:
- AWS Secrets Manager
- environment variables

---

## PII Detection Is Mandatory

All ingestion pipelines must run:
- Presidio PII detection

Rule:
PII findings pause ingestion until reviewed.

---

# 10. Observability Learnings

## Observability Must Be Built Early

Late observability caused:
- debugging delays
- hidden failures
- evaluation blind spots

Rule:
Every agent emits:
- latency
- retries
- provider
- fallback status
- estimated cost
- execution status

---

## CloudWatch Was Sufficient for Phase 1

Approved stack:
- CloudWatch Logs
- CloudWatch Metrics
- AWS X-Ray
- Sentry

Prometheus/Grafana deferred to Phase 2.

---

# 11. Known Pitfalls

## Common Failure Modes

### Retrieval Drift
Symptoms:
- declining faithfulness
- irrelevant context
Usually caused by:
- outdated embeddings
- poor chunking
- missing reranking

---

### Evaluation Drift
Symptoms:
- high scores but poor user satisfaction
Usually caused by:
- synthetic dataset overfitting
- stale benchmarks

---

### Agent Retry Loops
Symptoms:
- duplicate executions
- checkpoint corruption
Cause:
- hidden retries

---

### Collection Dimension Mismatch
Problem:
Embedding dimension changes broke Qdrant collections.
Rule:
New embedding dimensions require new collections.

---

# 12. Anti-Patterns

Never:
- Skip evaluation
- Deploy without Unified Score
- Ignore adversarial failures
- Share mutable state across agents
- Hardcode model providers
- Use fixed-only chunking
- Mix orchestration and business logic
- Mutate production vector collections
- Add silent fallbacks
- Hide retries inside nodes
- Store operational truth only in Redis
- Bypass deployment approval flow

---

# 13. Approved Exceptions

## Local Inference Mode
Allowed for:
- development
- offline testing
- cost-sensitive environments
Restrictions:
- cannot recommend cloud-only optimizations
- must clearly indicate local execution mode

---

# 14. Historical Timeline

## Phase 1 Decisions (May 2026)
Approved:
- LangGraph
- ECS Fargate
- Qdrant
- FastAPI
- MLflow
- Redis
- PostgreSQL
- RAGAS
- Unified Score
- Hybrid retrieval
- reranking
- adversarial evaluation

---

# 15. Future Migration Notes

Potential future migrations:
| Current | Future Option |
|---|---|
| ECS Fargate | EKS |
| CloudWatch | OpenTelemetry |
| Redis checkpoints | durable workflow store |
| Cohere reranker | local reranker |
| OpenAI embeddings | hybrid embedding stack |

---

# 16. Open Technical Risks

## Risk: Synthetic Evaluation Bias
Problem:
Synthetic Q&A may not reflect real production queries.
Mitigation:
Use production query sampling.

---

## Risk: LLM API Cost Growth
Mitigation:
- provider abstraction
- local embedding fallback
- score-based optimization

---

## Risk: Retrieval Quality Regression
Mitigation:
- continuous evaluation
- score trending
- rollback automation

---

# 17. Engineering Guidance for Future Contributors

Before making major changes:
1. Read:
   - CLAUDE.md
   - memory.md
   - architecture docs
2. Understand:
   - retrieval flow
   - LangGraph orchestration
   - evaluation pipeline
3. Never optimize one metric in isolation.
4. Any optimization affecting:
   - retrieval
   - faithfulness
   - deployment safety
   requires evaluation validation.

---

# 18. Final Reminder

AutoRAG is an autonomous RAG quality platform.
The system succeeds ONLY if:
- retrieval improves continuously
- hallucinations decrease
- evaluations remain trustworthy
- deployments remain safe
- observability remains strong

Long-term maintainability is more important than short-term shortcuts.
