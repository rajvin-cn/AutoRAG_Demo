# 🚀 Starter Kit — Team 2

**Team:** Team 2 | **Lead:** Mrityunjay | **Members:** Dorababu, Mandar Aarondekar
**Phase:** D ✅ → E ✅ | **Sprint:** Sprint 3 ✅ DONE (D-15, D-16, D-17) | All Team 2 tasks DONE
**Updated:** 03-Jul-2026 (IST) | **Prepared By:** Mahesh Kumar
**Dashboard:** `project-guides/autorag-task-tracker.html` | **Task Tracker:** `.claude/TASK_TRACKER.md`

---

# 📋 Table of Contents

1. [Team Overview](#1--team-overview)
2. [Quick Start](#2--quick-start)
3. [Team Ownership](#3--team-ownership)
4. [Sprint Tasks](#4-sprint-tasks)
5. [Dependencies](#5-dependencies)
6. [Architecture Overview](#6-architecture-overview)
7. [Rules & Governance](#7-rules--governance)
8. [Environment Setup](#8-environment-setup)
9. [Testing & PR Checklist](#9-testing--pr-checklist)
10. [Definition of Done](#10-definition-of-done)
11. [Common Mistakes](#11-common-mistakes)
12. [Escalation Matrix](#12-escalation-matrix)
13. [How to Raise a Pull Request](#13--how-to-raise-a-pull-request)
14. [MANDATORY — Before You Raise a PR](#14--mandatory--before-you-raise-a-pr)
15. [How to Update the Task Tracker](#15-how-to-update-the-task-tracker)
16. [Questions & Resources](#16-questions--resources)
17. [Master Checklist](#17--master-checklist)

---

# 1. 👨‍💻 Team Overview

## Team Members

| Name | Role | Responsibility |
|------|------|---------------|
| Mrityunjay | Lead | Unified Score + Evaluation orchestration |
| Dorababu | Engineer | RAGAS metrics + MLflow integration |
| Mandar Aarondekar | Engineer | Adversarial Q&A benchmark |

## Current Phase

```
Phase A  ✅ Complete
Phase B  ✅ Complete
Phase C  ✅ Complete
Phase D  ✅ Sprint 3 — All Team 2 Phase D tasks DONE
  D-15  ✅ DONE — Unified Score Formula (merged 26-Jun-2026)
  D-16  ✅ DONE — RAGAS Metrics Integration (cherry-picked from PR #21, 26-Jun-2026)
  D-17  ✅ DONE — Adversarial Q&A Benchmark
Phase E  ✅ No Phase E tasks assigned to Team 2 — maintenance/support mode
Phase F  ✅ Phase F monitoring (F-11 ✅, F-13 ✅ via shared infra)
```

[↑ Back to top](#-table-of-contents)

---

# 2. 🚀 Quick Start

### Current State

```
All Team 2 tasks are DONE:

D-15 ✅  Unified Score Formula — merged
D-16 ✅  RAGAS Metrics + MLflow Integration — merged
D-17 ✅  Adversarial Q&A Benchmark Runner — merged

Team 2 is now in maintenance/support mode.
Support other teams with evaluation integration queries.
```

### Read These Files First

```
.claude/rules/evaluator-standards.md
.claude/rules/80-testing-quality.md
.claude/rules/86-cost-latency-monitoring.md
.claude/rules/ai-safety.md
security/guardrails/test-datasets/adversarial-qa.json
.claude/docs/GRAPH_STATE.md
```

### Your Important Folders

```
autorag-server/
├── app/
│   ├── services/
│   │   ├── evaluation_service.py   ⭐ (D-15 ✅ — Unified Score)
│   │   ├── ragas_service.py        ⭐ (D-16 ✅)
│   │   └── adversarial_service.py  ⭐ (D-17 ✅)
│   └── graph/nodes/
│       ├── evaluator.py            ⭐ (E-3 ✅)
│       ├── ingestion.py            ⭐ (E-9 ✅)
│       └── query_rewriter.py       ⭐ (E-7 ✅)
├── tests/
└── config/
    └── model_pricing.yaml          ⭐
```

[↑ Back to top](#-table-of-contents)

---

# 3. 🎯 Team Ownership

## You OWN

```
Agent 1 — Ingestion Agent (E-9 ✅)
Agent 2 — Query Rewriter Agent (E-7 ✅)
Agent 5 — Evaluator
Unified Score Formula (D-15 ✅)
RAGAS Metrics — Faithfulness, Recall, Precision, Relevancy (D-16 ✅)
Adversarial Q&A Benchmark (D-17 ✅)
MLflow Evaluation Telemetry
Deployment Gate Logic (reads unified_score)
```

## You DO NOT OWN

```
❌ Hybrid Search (Team 6)
❌ Vector Client (Team 6)
❌ Chunking (Teams 6, 8)
❌ Cohere Reranker (Team 8)
❌ ECS Deployment (Team 10)
❌ LangGraph graph wiring (Team 4)
```

[↑ Back to top](#-table-of-contents)

---

# 4. Sprint Tasks

---

## D-15 — Unified Score Formula

### Branch

```
feature/D-15-unified-score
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
faithfulness<0.5 → hard_block (non-bypassable regardless of score)
```

### GraphState Fields

```python
# Inputs (written by earlier nodes)
GraphState.recall
GraphState.quality
GraphState.faithfulness
GraphState.latency_ms
GraphState.cost_usd

# Outputs (written by Evaluator node)
GraphState.unified_score
GraphState.deployment_action   # deploy | hitl | retry | hard_block
GraphState.approval_required   # True if hitl
```

### Acceptance Criteria

```
✓ UnifiedScoreService in app/services/evaluation_service.py
✓ Exact formula weights (0.25, 0.35, 0.25, 0.10, 0.05)
✓ faithfulness < 0.5 → hard_block regardless of total score
✓ Score clamped to [0.0, 1.0]
✓ Evaluator node writes unified_score + deployment_action
✓ Unit tests: 6+ cases covering all 4 gate branches
✓ make lint + make test pass
```

---

## D-16 — RAGAS Metrics Integration

### Branch

```
feature/D-16-ragas-metrics
```

### Objective

Run RAGAS evaluation on each pipeline run and feed results into Unified Score.

### RAGAS → Unified Score Mapping

```
RAGAS faithfulness      → faithfulness input
RAGAS context_recall    → recall input
RAGAS answer_relevancy  → quality input
RAGAS context_precision → diagnostic only (not in formula)
```

### Extended Retrieval Metrics (approved 18-Jun-2026)

```
MRR                 (Mean Reciprocal Rank)      → ranking quality — detects failures recall alone misses
nDCG                (Norm. Discounted CG)       → rewards top-ranked docs over lower-ranked ones
Recall@5            fraction of relevant docs in top 5  → primary UX signal
Recall@10           fraction of relevant docs in top 10 → sparse-query degradation detection
search_latency_ms   end-to-end retrieval time   → feeds Unified Score −0.10×Latency penalty term
```

### MLflow Metrics (Rule 86 — Mandatory — 12 metrics + 1 param)

```python
mlflow.log_metrics({
    "unified_score": ...,
    "cost_per_query_usd": ...,
    "latency_p95_ms": ...,
    "total_tokens": ...,
    "faithfulness": ...,
    "context_recall": ...,
    "mrr": ...,
    "ndcg": ...,
    "recall_at_5": ...,
    "recall_at_10": ...,
    "search_latency_ms": ...,
})
mlflow.log_param("llm_provider", provider)      # string — must be log_param not log_metric
```

### Acceptance Criteria

```
✓ RAGASService in app/services/ragas_service.py
✓ Returns all 9 RAGAS metrics per evaluation run (4 original + 5 extended)
✓ RAGAS outputs feed into UnifiedScoreService.compute()
✓ MLflow run opened per evaluation call
✓ 11 mandatory MLflow metrics + 1 param logged (Rule 86)
✓ Integration test: 3 Q&A pairs → 9 metrics returned
✓ make lint + make test pass
```

---

## D-17 ✅ — Adversarial Q&A Benchmark

### Branch

```
feature/D-17-adversarial-tests
```

### Objective

Run the 10-question adversarial benchmark. Any fabricated answer = hard block. pass_rate must equal exactly 1.0.

### Flow

```
security/guardrails/test-datasets/adversarial-qa.json (10 questions)
           ↓
    AdversarialService.run_benchmark()
           ↓
    pass_rate == 1.0?
    YES → deployment eligible
    NO  → hard block (not 0.9, not 0.95 — must be exactly 1.0)
```

### Acceptance Criteria

```
✓ AdversarialService in app/services/adversarial_service.py
✓ Loads from security/guardrails/test-datasets/adversarial-qa.json
✓ pass_rate == 1.0 required (exactly — not >= 0.9)
✓ pass_rate < 1.0 → blocks deployment
✓ adversarial_pass_rate written to GraphState
✓ Integration test: fabricating answer → passed=False
✓ Integration test: correctly refusing unanswerable → passed=True
✓ make lint + make test pass
```

[↑ Back to top](#-table-of-contents)

---

# 5. Dependencies

| Dependency | Team | Status |
|---|---|---|
| D-12 ✅ Gemini Embeddings | Team 5 | ✅ DONE — RAGAS vector comparison |
| D-13 ✅ Hybrid Search | Team 6 | ✅ DONE — Retrieval pipeline to score |
| D-14 🔴 Cohere Rerank | Team 8 | 🔴 PENDING (stub, verified 30-Jun-2026) — evaluator runs on un-reranked chunks until fixed |

### Teams That Depended on Team 2

```
Team 10  Deploy Gate       ← reads unified_score + deployment_action ✅ wired
Team 4   D-9 ✅ Retry Edges   ← routes on deployment_action ✅ wired
All Phase E teams          ← evaluator drove the autonomous loop ✅ complete
```

[↑ Back to top](#-table-of-contents)

---

# 6. Architecture Overview

```
                AutoRAG 9-Agent Loop
                         │
        ┌────────────────┴────────────────┐
        │                                 │
   Retrieval Stack                  Evaluation Stack ⭐
        │                                 │
   D-10 ✅ Vector Client            D-15 ✅ Unified Score
   D-11 ✅ Chunking               D-16 ✅ RAGAS Metrics
   D-12 ✅ Embeddings             D-17 ✅ Adversarial Tests
   D-13 ✅ Hybrid Search                     │
   D-14 🔴 Cohere Rerank (stub)   Deploy Gate ✅ wired
                                         │
                              deploy | hitl | retry | hard_block
```

[↑ Back to top](#-table-of-contents)

---

# 7. Rules & Governance

### Rule 86 — MLflow (Mandatory — 7 metrics per evaluation run)

```
unified_score        cost_per_query_usd    latency_p95_ms
total_tokens         llm_provider_used     faithfulness
context_recall
```

### Hard Safety Rules

```
faithfulness < 0.5           → hard block (non-bypassable)
adversarial_pass_rate < 1.0  → hard block (non-bypassable)
Never override safety blocks
```

### Formula Weights (FROZEN)

```
Do not change: 0.25 | 0.35 | 0.25 | 0.10 | 0.05
Architecture Review required to modify
```

### Never

```
❌ Change formula weights without Architecture Review
❌ Accept adversarial pass_rate < 1.0
❌ Log raw query text in MLflow (PII violation)
❌ Hardcode API keys or MLflow URI
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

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

[↑ Back to top](#-table-of-contents)

---

# 9. Testing & PR Checklist

### Lint

```bash
cd autorag-server && uv run ruff check app
```

🟢 Expected: `All checks passed!`

### Tests

```bash
uv run pytest tests/ -q
```

🟢 Expected: `X passed, 0 failed`

### Type Check

```bash
uv run mypy app
```

🟢 Expected: `Success: no issues found`

### Branch Rules

```
✅ feature/D-15-unified-score     → development
✅ feature/D-16-ragas-metrics     → development
✅ feature/D-17-adversarial-tests → development

❌ Never PR to main
❌ Never PR to staging
```

### 🏁 One-Line Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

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

[↑ Back to top](#-table-of-contents)

---

# 11. Common Mistakes

```
❌ Modifying formula weights (0.25, 0.35, 0.25, 0.10, 0.05)
❌ Accepting adversarial pass rate < 1.0
❌ Logging raw user queries in MLflow (PII violation)
❌ Forgetting to open mlflow.start_run() per evaluation
❌ Wrong RAGAS metric → Unified Score mapping
❌ PR to main branch
```

[↑ Back to top](#-table-of-contents)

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

[↑ Back to top](#-table-of-contents)

---

# 13. 🔀 How to Raise a Pull Request

---

## D-15 — Unified Score Formula

### Step 1 — Create your branch from `development`

```bash
git checkout development
git pull origin development
git checkout -b feature/D-15-unified-score
```

### Step 2 — Work and commit incrementally

```bash
git add autorag-server/app/services/evaluation_service.py \
        autorag-server/app/graph/nodes/evaluator.py \
        autorag-server/tests/

git commit -m "feat(eval): D-15 Unified Score computation service

- UnifiedScoreService with exact formula weights (0.25|0.35|0.25|0.10|0.05)
- faithfulness < 0.5 → hard_block regardless of total score
- Score clamped to [0.0, 1.0]
- deployment_action: deploy | hitl | retry | hard_block
- Unit tests: 6+ cases covering all 4 gate branches"
```

### Step 3 — Push and open PR

```bash
git push origin feature/D-15-unified-score
```

Go to **GitHub → Pull Requests → New Pull Request**:
- **Base**: `development` ← **never `main` or `staging`**
- **Compare**: `feature/D-15-unified-score`

### Step 4 — PR title and body

**Title**: `feat(eval): D-15 Unified Score computation service`

**Body**:
```
## Summary
- UnifiedScoreService with frozen formula weights
- faithfulness < 0.5 → hard_block (non-bypassable)
- deployment_action written to GraphState

## Task
Closes D-15 — feature/D-15-unified-score

## Testing
- [ ] Unit test: score >= 0.85 → deploy
- [ ] Unit test: score 0.70–0.84 → hitl
- [ ] Unit test: score < 0.70 → retry
- [ ] Unit test: faithfulness=0.40 → hard_block (even if score >= 0.85)
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] Formula weights unchanged (0.25|0.35|0.25|0.10|0.05)
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-15 → DONE
```

### Step 5 — Request review

- Assign **Mrityunjay** as reviewer
- Tag **Mahesh Kumar** — formula is frozen contract, needs architect sign-off
- Post in team channel: "D-15 PR raised — evaluator gate live"

### Step 6 — After merge

```bash
git checkout development && git pull origin development
```

Update `.claude/TASK_TRACKER.md` → D-15 to `DONE`.
Notify Team 10: `unified_score` + `deployment_action` now available.

---

## D-16 — RAGAS Metrics Integration

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/D-16-ragas-metrics
```

### Step 2 — Install and commit

```bash
uv add ragas datasets mlflow

git add autorag-server/app/services/ragas_service.py \
        autorag-server/tests/ \
        autorag-server/pyproject.toml

git commit -m "feat(eval): D-16 RAGAS metrics + MLflow logging (Rule 86)

- RAGASService: faithfulness, context_recall, answer_relevancy, context_precision
- RAGAS outputs mapped to UnifiedScoreService inputs
- 7 mandatory MLflow metrics logged per evaluation run
- Integration test: 3 Q&A pairs → 4 metrics returned"
```

### Step 3 — Push and PR

```bash
git push origin feature/D-16-ragas-metrics
```

**Title**: `feat(eval): D-16 RAGAS metrics + MLflow logging`

**Body**:
```
## Summary
- RAGASService returns all 4 RAGAS metrics
- Maps faithfulness/recall/relevancy into Unified Score
- 7 MLflow metrics logged per run (Rule 86)

## Task
Closes D-16 — feature/D-16-ragas-metrics

## Testing
- [ ] Integration test: 3 Q&A pairs → 4 metrics
- [ ] MLflow run contains 7 required metrics
- [ ] No raw query text in MLflow (PII)
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-16 → DONE
```

---

## D-17 ✅ — Adversarial Q&A Benchmark

### Step 1 — Create branch

```bash
git checkout development && git pull origin development
git checkout -b feature/D-17-adversarial-tests
```

### Step 2 — Commit

```bash
git add autorag-server/app/services/adversarial_service.py \
        autorag-server/tests/

git commit -m "feat(eval): D-17 ✅ Adversarial Q&A benchmark runner

- AdversarialService loads security/guardrails/test-datasets/adversarial-qa.json
- pass_rate == 1.0 required (not >= 0.9)
- pass_rate < 1.0 → blocks deployment
- adversarial_pass_rate written to GraphState
- Integration tests: fabrication blocked, refusal passes"
```

### Step 3 — Push and PR

```bash
git push origin feature/D-17-adversarial-tests
```

**Title**: `feat(eval): D-17 ✅ Adversarial Q&A benchmark runner`

**Body**:
```
## Summary
- Loads 10 unanswerable questions from adversarial-qa.json
- pass_rate must equal exactly 1.0 (not 0.9)
- Any fabrication = hard block

## Task
Closes D-17 ✅ — feature/D-17-adversarial-tests

## Testing
- [ ] Fabricating pipeline → passed=False
- [ ] Correctly refusing unanswerable → passed=True
- [ ] adversarial_pass_rate=0.9 → deployment blocked
- [ ] make lint + make test pass

## Checklist
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] TASK_TRACKER.md D-17 ✅ → DONE
```

### Step 5 — Reviewers

All three tasks: assign **Mrityunjay**, tag **Mahesh Kumar**.

### Step 6 — After D-17 ✅ merge

Update TASK_TRACKER.md D-17 ✅ → DONE.
Notify Teams 4, 10: full evaluation stack complete — retry routing + deploy gate live.

[↑ Back to top](#-table-of-contents)

---

# 14. ⚠️ MANDATORY — Before You Raise a PR

> CI will automatically block your merge if any of these fail.
> Run every step locally BEFORE raising a PR. No exceptions.

### ✅ Step 1 — Lint

```bash
cd autorag-server
uv run ruff check app
```

🟢 Expected: `All checks passed!`

### ✅ Step 2 — Tests

```bash
uv run pytest tests/ -q
```

🟢 Expected: `X passed, 0 failed`

### ✅ Step 3 — Type Check

```bash
uv run mypy app
```

🟢 Expected: `Success: no issues found`

### ✅ Step 4 — Branch Rule

| ✅ DO | ❌ NEVER |
|---|---|
| PR → `development` | PR → `main` |
| Branch: `feature/D-15-unified-score` | PR → `staging` |
| Formula weights unchanged | Modify weights without review |

### 🏁 One-Line Final Gate

```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```

[↑ Back to top](#-table-of-contents)

---

# 15. How to Update the Task Tracker

After each task merges into `development`:

All Team 2 tasks (D-15, D-16, D-17 ✅) are already marked DONE in TASK_TRACKER.md. (Note: E-9 and E-10 are Team 9 tasks, not Team 2 — removed from this line, was a mislabel.)

If supporting another team's integration, update the relevant task row:

1. Open [`.claude/TASK_TRACKER.md`](../../.claude/TASK_TRACKER.md)
2. Find the relevant row and verify status shows `DONE`
3. If updating a tracker note, commit:

```bash
git add .claude/TASK_TRACKER.md
git commit -m "docs(tracker): Team 2 support note update"
git push origin development
```

5. Post in team channel with update

[↑ Back to top](#-table-of-contents)

---

# 16. Questions & Resources

| Question | Resource |
|---|---|
| Evaluator standards | [`.claude/rules/evaluator-standards.md`](../../.claude/rules/evaluator-standards.md) |
| Testing quality rules | [`.claude/rules/80-testing-quality.md`](../../.claude/rules/80-testing-quality.md) |
| Cost & MLflow rules | [`.claude/rules/86-cost-latency-monitoring.md`](../../.claude/rules/86-cost-latency-monitoring.md) |
| AI safety + hallucination | [`.claude/rules/ai-safety.md`](../../.claude/rules/ai-safety.md) |
| AI guardrails | [`.claude/rules/ai-guardrails.md`](../../.claude/rules/ai-guardrails.md) |
| GraphState field ownership | [`.claude/docs/GRAPH_STATE.md`](../../.claude/docs/GRAPH_STATE.md) |
| Adversarial test dataset | [`security/guardrails/test-datasets/adversarial-qa.json`](../../security/guardrails/test-datasets/adversarial-qa.json) |
| Architecture overview | [`.claude/docs/ARCHITECTURE.md`](../../.claude/docs/ARCHITECTURE.md) |
| Team blocker | Mrityunjay (lead) |
| Formula / architecture | Mahesh Kumar |
| MLflow setup | Bhavesh Patel |

[↑ Back to top](#-table-of-contents)

---

# 17. ✅ Master Checklist

> Copy into your PR description. Tick before clicking "Create PR".

### D-15 — Unified Score Formula

```
- [ ] UnifiedScoreService in app/services/evaluation_service.py
- [ ] Formula: 0.25×Recall + 0.35×Quality + 0.25×Faithfulness − 0.10×Latency − 0.05×Cost
- [ ] faithfulness < 0.5 → hard_block (non-bypassable)
- [ ] Score clamped to [0.0, 1.0]
- [ ] deployment_action: deploy | hitl | retry | hard_block
- [ ] approval_required = True for hitl branch
- [ ] Unit test: score >= 0.85 → deploy
- [ ] Unit test: 0.70 <= score < 0.85 → hitl
- [ ] Unit test: score < 0.70 → retry
- [ ] Unit test: faithfulness=0.40 → hard_block (regardless of score)
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] No secrets in diff
- [ ] Formula weights unchanged (0.25|0.35|0.25|0.10|0.05)
- [ ] TASK_TRACKER.md D-15 → DONE
- [ ] Team 10 notified: deploy gate can read unified_score
```

### D-16 — RAGAS Metrics

```
- [ ] RAGASService in app/services/ragas_service.py
- [ ] Returns: faithfulness, context_recall, answer_relevancy, context_precision
- [ ] faithfulness → faithfulness input to Unified Score
- [ ] context_recall → recall input to Unified Score
- [ ] answer_relevancy → quality input to Unified Score
- [ ] MLflow run opened per evaluation call
- [ ] 12 MLflow metrics + 1 param logged per Rule 86: unified_score, cost_per_query_usd, latency_p95_ms, total_tokens, faithfulness, context_recall, mrr, ndcg, recall_at_5, recall_at_10, search_latency_ms (metrics) + mlflow.log_param("llm_provider", provider)
- [ ] No raw query text in MLflow (PII)
- [ ] Integration test: 3 Q&A pairs → 4 metrics returned
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] TASK_TRACKER.md D-16 → DONE
```

### D-17 ✅ — Adversarial Benchmark

```
- [ ] AdversarialService in app/services/adversarial_service.py
- [ ] Loads from security/guardrails/test-datasets/adversarial-qa.json
- [ ] 10 questions tested per run
- [ ] pass_rate == 1.0 required (exactly, not >= 0.9)
- [ ] pass_rate < 1.0 → deployment blocked
- [ ] adversarial_pass_rate written to GraphState
- [ ] Integration test: fabrication pipeline → passed=False
- [ ] Integration test: refusal pipeline → passed=True
- [ ] uv run ruff check app — zero errors
- [ ] uv run pytest tests/ -q — all pass
- [ ] uv run mypy app — no issues
- [ ] Branch → development
- [ ] TASK_TRACKER.md D-17 ✅ → DONE
- [ ] Teams 4, 10 notified: full eval stack complete
```

[↑ Back to top](#-table-of-contents)
