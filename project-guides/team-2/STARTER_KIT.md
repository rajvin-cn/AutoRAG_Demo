# 🚀 Starter Kit — Team 2

**Team:** Team 2
**Lead:** Mrityunjay
**Members:** Dorababu, Mandar Aarondekar

**Phase:** D → E
**Sprint:** Sprint 3 (main implementation)

**Updated:** 18-Jun-2026

**Prepared By:** Mahesh Kumar

**Dashboard:** `project_docs/7_Tasks/autorag-task-tracker.html`

**Task Tracker:** `.claude/TASK_TRACKER.md`

---

# 📋 Table of Contents

1. Team Overview
2. Quick Start
3. Team Ownership
4. Sprint Tasks
5. Dependencies
6. Architecture Overview
7. Rules & Governance
8. Environment Setup
9. Testing & PR Checklist
10. Definition of Done
11. Common Mistakes
12. Escalation Matrix

---

# 1. 👨‍💻 Team Overview

## Team Members

| Name | Role | Responsibility |
|------|------|---------------|
| Mrityunjay | Lead | Unified Score + Evaluation orchestration |
| Dorababu | Engineer | RAGAS metrics + MLflow integration |
| Mandar Aarondekar | Engineer | Adversarial Q&A benchmark |

---

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ⏳ Sprint 3 — Team 2 Main Work
Phase E  🔜 E-1 Diagnoser Agent
Phase F  ⏳ Future
```

---

# 2. 🚀 Quick Start

### Your Current Goal

```
Wait for D-12 + D-13 + D-14 to merge.
Then build:

D-15  Unified Score Formula
D-16  RAGAS Metrics Integration
D-17  Adversarial Benchmark Runner
```

---

### Read These Files First

```
.claude/rules/evaluator-standards.md
.claude/rules/80-testing-quality.md
.claude/rules/86-cost-latency-monitoring.md
.claude/rules/ai-safety.md
security/guardrails/test-datasets/adversarial-qa.json
.claude/docs/GRAPH_STATE.md
```

---

### Your Important Folders

```
autorag-server/
├── app/
│   ├── services/
│   │   ├── evaluation_service.py   ⭐ (D-15)
│   │   ├── ragas_service.py        ⭐ (D-16)
│   │   └── adversarial_service.py  ⭐ (D-17)
│   └── graph/nodes/
│       └── evaluator.py            ⭐
├── tests/
└── config/
    └── model_pricing.yaml          ⭐
```

---

# 3. 🎯 Team Ownership

## You OWN

```
Agent 5 — Evaluator

Unified Score Formula
RAGAS Metrics (Faithfulness, Recall, Precision, Relevancy)
Adversarial Q&A Benchmark
MLflow Evaluation Telemetry
Deployment Gate Logic
```

---

## You DO NOT OWN

```
❌ Hybrid Search
❌ Vector Client
❌ Chunking
❌ Cohere Reranker
❌ ECS Deployment
❌ LangGraph graph wiring (Team 4)
```

---

# 4. Sprint Tasks

---

## D-15 — Unified Score Formula

### Branch

```
feature/unified-score
```

### Objective

Implement the canonical quality metric that controls all deployment decisions.

### Formula (FROZEN — never change weights without Architecture Review)

```
Score = (0.25 × Recall)
      + (0.35 × Quality)
      + (0.25 × Faithfulness)
      − (0.10 × Latency_normalised)
      − (0.05 × Cost_normalised)
```

### Score Gates

```
>= 0.85          → deploy (autonomous)
0.70 – 0.84      → hitl (manual approval)
< 0.70           → retry (Diagnoser loop)
faithfulness<0.5 → hard_block (non-bypassable)
```

### Input → Output

```python
# Input
GraphState.recall
GraphState.quality
GraphState.faithfulness
GraphState.latency_ms
GraphState.cost_usd

# Output
GraphState.unified_score
GraphState.deployment_action   # deploy | hitl | retry | hard_block
GraphState.approval_required   # True if hitl
```

### Acceptance Criteria

```
✓ UnifiedScoreService in app/services/evaluation_service.py
✓ Exact formula weights (0.25, 0.35, 0.25, 0.10, 0.05)
✓ faithfulness < 0.5 → hard_block regardless of total
✓ Score clamped to [0.0, 1.0]
✓ Evaluator node writes unified_score + deployment_action
✓ Unit tests: 6+ cases covering all 4 branches
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout development && git pull origin development
2. git checkout -b feature/unified-score
3. Implement + test
4. cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
5. git push origin feature/unified-score
6. GitHub → New PR → base: development
7. Title: feat(eval): D-15 Unified Score computation service
8. Reviewers: Mrityunjay, Mahesh Kumar
9. Labels: sprint-3, phase-d
```

---

## D-16 — RAGAS Metrics Integration

### Branch

```
feature/ragas-metrics
```

### Objective

Run RAGAS evaluation on each pipeline run and feed results into Unified Score.

### RAGAS → Unified Score Mapping

```
RAGAS faithfulness      → faithfulness input
RAGAS context_recall    → recall input
RAGAS answer_relevancy  → quality input
RAGAS context_precision → diagnostic only
```

### MLflow Metrics (Rule 86 — Mandatory)

```python
mlflow.log_metrics({
    "unified_score": ...,
    "cost_per_query_usd": ...,
    "latency_p95_ms": ...,
    "total_tokens": ...,
    "llm_provider_used": ...,
    "faithfulness": ...,
    "context_recall": ...,
})
```

### Acceptance Criteria

```
✓ RAGASService in app/services/ragas_service.py
✓ Returns all 4 RAGAS metrics
✓ RAGAS outputs feed into UnifiedScoreService.compute()
✓ MLflow run opened per evaluation call
✓ 7 mandatory metrics logged (Rule 86)
✓ Integration test: 3 Q&A pairs → 4 metrics returned
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout -b feature/ragas-metrics
2. uv add ragas datasets mlflow
3. Implement + test
4. Run pre-PR gate (see Section 9)
5. git push origin feature/ragas-metrics
6. Title: feat(eval): D-16 RAGAS metrics + MLflow logging
```

---

## D-17 — Adversarial Q&A Benchmark

### Branch

```
feature/adversarial-tests
```

### Objective

Run the 10-question adversarial benchmark. Any fabricated answer = hard block.

### Flow

```
adversarial-qa.json (10 questions)
           ↓
    AdversarialService.run_benchmark()
           ↓
    pass_rate == 1.0?
           ↓
    YES → deployment eligible
    NO  → hard block
```

### Acceptance Criteria

```
✓ AdversarialService in app/services/adversarial_service.py
✓ Loads from security/guardrails/test-datasets/adversarial-qa.json
✓ pass_rate == 1.0 required (not 0.9, not 0.95 — exactly 1.0)
✓ pass_rate < 1.0 → blocks deployment
✓ adversarial_pass_rate written to GraphState
✓ Integration test: fabricating pipeline → passed=False
✓ Integration test: refusing pipeline → passed=True
✓ make lint + make test pass
```

### How to Raise a PR

```
1. git checkout -b feature/adversarial-tests
2. Implement + test
3. Run pre-PR gate
4. git push origin feature/adversarial-tests
5. Title: feat(eval): D-17 Adversarial Q&A benchmark runner
```

---

# 5. Dependencies

| Dependency | Team | Sprint | Status |
|---|---|---|---|
| D-12 Gemini Embeddings | Team 5 | Sprint 2 | Needed for RAGAS vector comparison |
| D-13 Hybrid Search | Team 6 | Sprint 3 | Retrieval pipeline to score |
| D-14 Cohere Rerank | Team 8 | Sprint 3 | Full 4-stage stack before eval |

### Teams Waiting on You

```
Team 10  D-18 Deploy Gate  ← reads unified_score + deployment_action
Team 4   D-9 Retry Edges   ← routes on deployment_action
All Sprint 4 teams         ← evaluator drives the autonomous loop
```

---

# 6. Architecture Overview

```
                AutoRAG 9-Agent Loop
                         │
        ┌────────────────┴────────────────┐
        │                                 │
   Retrieval Stack                  Evaluation Stack ⭐
        │                                 │
   D-10 Vector Client            D-15 Unified Score
   D-11 Chunking                 D-16 RAGAS Metrics
   D-12 Embeddings               D-17 Adversarial Tests
   D-13 Hybrid Search                     │
   D-14 Cohere Rerank            D-18 Deploy Gate
                                         │
                              deploy / hitl / retry / hard_block
```

---

# 7. Rules & Governance

### Rule 86 — Cost & Latency (Mandatory)

```
Every evaluation run MUST log to MLflow:
  unified_score
  cost_per_query_usd
  latency_p95_ms
  total_tokens
  llm_provider_used
  faithfulness
  context_recall
```

### Hard Safety Rules

```
faithfulness < 0.5       → hard block (non-bypassable)
adversarial_pass_rate < 1.0 → hard block
Never override safety blocks for any reason
```

### Never

```
❌ Change formula weights without Architecture Review
❌ Accept adversarial pass_rate < 1.0
❌ Log raw query text in metrics (PII violation)
❌ Hardcode API keys or MLflow URI
```

---

# 8. Environment Setup

```bash
cd autorag-server
uv add ragas datasets mlflow
uv sync --all-groups

docker compose up -d
uv run uvicorn app.main:app --reload
```

Required env vars (`autorag-server/.env.dev`):

```bash
GEMINI_API_KEY=euri-<key>
LLM_BASE_URL=https://api.euron.one/api/v1/euri
DATABASE_URL=postgresql+asyncpg://...
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...
MLFLOW_TRACKING_URI=http://localhost:5000
MAX_QUERY_COST_USD=0.05
```

---

# 9. Testing & PR Checklist

### Lint

```bash
cd autorag-server && uv run ruff check app
```

Expected: `All checks passed!`

---

### Tests

```bash
uv run pytest tests/ -q
```

Expected: `X passed, 0 failed`

---

### Type Check

```bash
uv run mypy app
```

Expected: `Success: no issues found`

---

### Branch Rules

```
✅ feature/unified-score      → development
✅ feature/ragas-metrics      → development
✅ feature/adversarial-tests  → development

❌ Never PR to main
❌ Never PR to testing
```

### One-Line Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

---

# 10. Definition of Done

```
✓ Code implemented
✓ Ruff lint passes
✓ Pytest passes
✓ Mypy passes
✓ Rule 86 followed (MLflow logs 7 metrics)
✓ faithfulness < 0.5 hard block verified in tests
✓ adversarial_pass_rate == 1.0 required — tested
✓ PR merged into development
✓ TASK_TRACKER.md updated to DONE
```

---

# 11. Common Mistakes

```
❌ Modifying formula weights (0.25, 0.35, 0.25, 0.10, 0.05)
❌ Accepting adversarial pass rate < 1.0
❌ Logging raw user queries in MLflow (PII violation)
❌ Forgetting to open mlflow.start_run() per evaluation
❌ Using wrong RAGAS metric → Unified Score mapping
❌ PR to main branch
```

---

# 12. Escalation Matrix

| Issue | Contact |
|---|---|
| Team Blocker | Mrityunjay |
| Formula / Architecture | Mahesh Kumar |
| MLflow Setup | Bhavesh Patel |
| RAGAS Library Issues | Dorababu |
| Adversarial Dataset | Mandar Aarondekar |
| Production Issue | Mahesh + Bhavesh |
