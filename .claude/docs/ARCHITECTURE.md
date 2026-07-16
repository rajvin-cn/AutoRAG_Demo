# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 10-Jul-2026 (IST)

---

# System Architecture — AutoRAG v3.0

## 5-Layer Platform Model

1. **Layer 1 — Dashboard**: Next.js 15 (`autorag-client/`) — 30+ screens (Sprint 4 + Sprint 6 + Phase G), Tailwind + shadcn/ui
2. **Layer 2 — API Service**: FastAPI, 38 REST endpoints (`autorag-server/app/routes/`)
3. **Layer 3 — Task Queue**: Redis + LangGraph state machine (`autorag-server/app/core/workflow.py`)
4. **Layer 4 — Agents**: 9 Python agent nodes (`autorag-server/app/graph/nodes/`)
5. **Layer 5 — Data Layer**: Supabase PostgreSQL (metadata + LangGraph checkpoints), Supabase Vector/pgvector (embeddings), Supabase Storage (raw docs)

---

## GraphState — Central Orchestration Contract

**Authoritative source**: `autorag-server/app/core/state.py`
**Re-export shim** (backward compat): `autorag-server/app/graph/state.py`

All agent nodes import from:
```python
from app.core.state import GraphState, initial_state
```

### Field Ownership Map

| Agent | Writes these GraphState fields |
|---|---|
| API boundary | `run_id`, `pipeline_id`, `organization_id`, `x_trace_id`, `state_version` |
| Query Rewriter | `rewritten_query`, `query_embedding` |
| Builder | `retrieved_chunks`, `hyde_document`, `retrieval_strategy` |
| Compressor | `compressed_context`, `token_count` |
| Evaluator | `unified_score`, `ragas_metrics`, `faithfulness`, `adversarial_pass_rate`, `latency_p95_ms`, `cost_per_query_usd`, `generated_answer`, `llm_provider_used` |
| Observer | `error_rate`, `quality_trend`, `alert_triggered` |
| Diagnoser | `failure_type`, `confidence`, `remediation_hint`, `root_cause_analysis` |
| Improver | `variant_config`, `variant_id` |
| Deployer | `ecr_image_uri`, `blue_task_arn`, `green_task_arn`, `deploy_status`, `active_task_arn`, `rollback_reason` |
| Any node | Appends to `execution_trace` (Rule 5: graph-state-governance.md) |
| Guardrail layer | `guardrail_blocked`, `guardrail_block_reason` |
| HITL gate | `approval_required`, `approval_token` |

### Safety Fields (read-only after set)

| Field | Type | Governance Rule |
|---|---|---|
| `guardrail_blocked` | `bool` | If `True` → all nodes STOP (ai-guardrails.md Rule 1) |
| `faithfulness` | `float` | `< 0.5` = hard deploy block (evaluator-standards.md Rule 6) |
| `adversarial_pass_rate` | `float` | `< 1.0` = deploy block (evaluator-standards.md Rule 7) |
| `approval_required` | `bool` | `True` when `0.70 <= unified_score < 0.85` |

---

## LangGraph Workflow — Node Graph

**Source**: `autorag-server/app/core/workflow.py`

### Nodes (9 total)

| Node name | Team | Implementation file |
|---|---|---|
| `ingestion` | Team 5 | `app/graph/nodes/ingestion.py` |
| `query_rewriter` | Team 2 | `app/graph/nodes/query_rewriter.py` |
| `builder` | Team 6 | `app/graph/nodes/builder.py` |
| `compressor` | Team 4 | `app/graph/nodes/compressor.py` |
| `evaluator` | Team 2 | `app/graph/nodes/evaluator.py` |
| `observer` | Team 10 | `app/graph/nodes/observer.py` |
| `diagnoser` | Team 4 | `app/graph/nodes/diagnoser.py` |
| `improver` | Team 4 | `app/graph/nodes/improver.py` |
| `deployer` | Team 10 | `app/graph/nodes/deployer.py` |

### Edge Routing

```
START
  → ingestion → query_rewriter → builder → compressor → evaluator

evaluator [conditional — _route_after_evaluator]:
  faithfulness < 0.5         → observer   (faithfulness hard block)
  unified_score >= 0.85
  AND adversarial_pass_rate = 1.0 → deployer  (auto-approve)
  unified_score >= 0.70      → deployer   (HITL approval required)
  else                       → observer   (retry / improve loop)

observer [conditional — _route_after_observer]:
  retry_count >= 3           → END
  else                       → diagnoser

diagnoser → improver

improver [conditional — _route_after_improver]:
  always                     → ingestion  (loop back for re-evaluation)

deployer → END
```

### Entry Point

`ingestion` — called first on every new pipeline run

### Checkpointing

`PostgresSaver` (wired — D-7/D-8/D-9, Jun 2026):
```python
from langgraph.checkpoint.postgres.aio import AsyncPostgresSaver
autorag_workflow = build_autorag_graph().compile(checkpointer=checkpointer)
```

---

## Key Data Flows

1. **Build Flow**: `ingestion` → `query_rewriter` → `builder`
2. **Evaluation Flow**: `compressor` → `evaluator` → (score gate) → `deployer` or `observer`
3. **Improvement Loop**: `observer` → `diagnoser` → `improver` → `ingestion` (loop)
4. **Query Flow**: API → `query_rewriter` → `builder` → `compressor` → `evaluator`

---

## Deployment Topology

| Environment | Compute | Database | Vector | Queue |
|---|---|---|---|---|
| Local | Docker Compose (7 services) | Docker PostgreSQL | Supabase Vector (dev tier) | Docker Redis |
| Dev | Docker Compose | Supabase PostgreSQL (dev) | Supabase Vector (dev) | Docker Redis |
| Staging | AWS ECS Fargate | Supabase PostgreSQL (staging) | Supabase Vector (staging) | AWS ElastiCache |
| Production | AWS ECS Fargate | Supabase PostgreSQL (prod) | Supabase Vector (prod) | AWS ElastiCache |

---

## Unified Score Gate

```
Score = 0.25×Recall + 0.35×Quality + 0.25×Faithfulness - 0.10×Latency - 0.05×Cost

>= 0.85  → autonomous deploy (deploy_approved=True)
0.70–0.84 → HITL required   (approval_required=True)
< 0.70   → retry loop       (observer → diagnoser → improver)
< 0.5 faithfulness → hard block (non-bypassable, any score)
```

Config field: `autorag-server/app/core/config.py` → `unified_score_gate` (default `0.85`)

