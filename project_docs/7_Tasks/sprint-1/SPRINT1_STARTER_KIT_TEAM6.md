# Sprint 1 Starter Kit — Team 6 (Lead: Sohail Sheikh)

**Phase**: D — Sprint 2 | **Status**: D-1 ✅ DONE — unblocked
**Updated**: 17-Jun-2026 | **Prepared by**: Mahesh Kumar (Coord)
**Live Dashboard**: [autorag-task-tracker.html](../autorag-task-tracker.html) | **Execution Board**: [.claude/TASK_TRACKER.md](../../../.claude/TASK_TRACKER.md) | **Hub**: [7_Tasks/README.md](../README.md)

---

## 📋 Table of Contents

1. [Team Members](#1-team-members)
2. [What to Do Right Now](#2-what-to-do-right-now)
3. [Your Sprint 1 Tasks](#3-your-sprint-1-tasks)
4. [Sprint 4 Preview — Your Implementation Task](#4-sprint-4-preview--your-implementation-task)
5. [Environment Setup](#5-environment-setup)
6. [Dependencies](#6-dependencies)
7. [Day-1 Checklist](#7-day-1-checklist)
8. [Key Files to Read First](#8-key-files-to-read-first)
9. [Architecture Notes](#9-architecture-notes)
10. [🚨 MANDATORY — Before You Raise a PR](#10--mandatory--before-you-raise-a-pr)
11. [How to Update the Task Tracker](#11-how-to-update-the-task-tracker)
12. [Questions?](#12-questions)

---

## 1. Team Members

| Name | Role | GitHub Handle |
|------|------|---------------|
| Sohail Sheikh | Lead — Vector Retrieval | @sohail |
| Raj K | Chunking Adapters | @raj |
| Mayuesh | Hybrid Search | @mayuesh |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Set up dev environment** — `cd autorag-server && uv sync --all-groups` + `docker compose up -d`
3. **Read retrieval spec** — `.claude/rules/50-rag-system.md` + `.claude/docs/DB_SCHEMA.md` (`retrieval_chunks` table)
4. **Design D-10 interfaces now** — draft `SupabaseVectorClient` method signatures while waiting for D-1
5. **Wait for D-1 (Team 10) then start D-10 immediately** — D-10 unblocks D-11, D-12, D-13, D-14

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

Team 6 builds the **4-stage retrieval stack** — the core of what makes AutoRAG a production-grade RAG system. You own the vector client, chunking strategies, and hybrid search pipeline.

### D-10 — Supabase Vector Client Wrapper

**Branch**: `feature/supabase-vector-client`
**Owner**: Sohail Sheikh (lead)
**Depends on**: D-1 (FastAPI shell exists), D-2 (schema exists ✅)

**What to build:**
- Async vector client wrapping Supabase pgvector operations
- Create per-pipeline vector tables: `autorag_{pipeline_id}_{version}`
- Insert, query, and delete vector embeddings
- Multi-tenant isolation: every query must include `organization_id`

**Acceptance criteria:**
- [ ] Client in `autorag-server/app/services/vector/supabase_vector_client.py`
- [ ] `async def create_vector_table(pipeline_id, version, org_id)` — creates isolated table
- [ ] `async def upsert_vectors(pipeline_id, version, vectors, metadata)` — batch insert
- [ ] `async def similarity_search(pipeline_id, version, query_vector, k=5)` — dense retrieval
- [ ] `async def delete_pipeline_table(pipeline_id, version)` — cleanup on pipeline decommission
- [ ] All queries scoped by `organization_id` (multi-tenancy mandatory)
- [ ] Embedding dimension 768 hardcoded (frozen contract — never change)
- [ ] Metadata columns per vector: `source_uri TEXT`, `chunk_strategy VARCHAR(100)`, `page_number INT`
- [ ] Integration tests using real Supabase Vector dev project
- [ ] `make lint` and `make test` pass

**Vector table naming (non-negotiable)**:
```
autorag_{pipeline_id}_{version}
```
Example: `autorag_018fcf7c_0d73_7e8a_b4f5_5e4f8f3a1b2c_v1`

---

### D-11 — Chunking Strategy Adapters

**Branch**: `feature/chunking-adapters`
**Owner**: Raj K
**Depends on**: D-3 (models), D-10 (vector client to store chunks)

**What to build:**
Three chunking strategies (all mandatory — Rule 50):
1. **Semantic chunking** — sentence-boundary aware, target 512 tokens
2. **Hierarchical chunking** — parent/child chunks (parent = full section, child = detail)
3. **Late chunking** — token-level chunking for LLM context windows

**Acceptance criteria:**
- [ ] Base class: `autorag-server/app/services/chunking/base_chunker.py`
- [ ] `SemanticChunker` in `app/services/chunking/semantic_chunker.py`
- [ ] `HierarchicalChunker` in `app/services/chunking/hierarchical_chunker.py`
- [ ] `LateChunker` in `app/services/chunking/late_chunker.py`
- [ ] All chunkers write `chunk_strategy`, `page_number`, `source_uri` metadata
- [ ] `parent_chunk_id` wired for hierarchical chunks (FK in `retrieval_chunks` table)
- [ ] `token_count` stored per chunk
- [ ] Chunker selected via pipeline config: `chunk_strategy` field in `pipelines` table
- [ ] Unit tests: verify chunk boundaries, metadata completeness
- [ ] `make lint` and `make test` pass

---

### D-13 — Dense + BM25 Hybrid Search Pipeline

**Branch**: `feature/hybrid-search`
**Owner**: Mayuesh
**Depends on**: D-10 (vector client), D-11 (chunks indexed)
**Sprint**: 2

**What to build:**
The 4-stage retrieval pipeline (Rule 50):
1. **Dense retrieval** — pgvector similarity search (via D-10)
2. **BM25 sparse retrieval** — keyword-based fallback (via PostgreSQL full-text search)
3. **Hybrid fusion** — RRF (Reciprocal Rank Fusion) to merge dense + sparse results
4. **Cross-encoder reranking** — Cohere Rerank v3 (fallback: BGE-Reranker)

**Acceptance criteria:**
- [ ] Retriever in `autorag-server/app/services/retrieval/hybrid_retriever.py`
- [ ] `async def retrieve(query, pipeline_id, version, org_id, k=5)` — full 4-stage pipeline
- [ ] Dense retrieval via D-10 vector client
- [ ] BM25 via PostgreSQL `tsvector` / `tsquery` on `retrieval_chunks.content_hash`
- [ ] RRF fusion: `score = 1 / (rank + 60)` summed across both rankings
- [ ] Cohere Rerank v3 via `COHERE_API_KEY` (note: key currently empty — use BGE fallback until key is distributed)
- [ ] BGE-Reranker as fallback when `COHERE_API_KEY` is empty
- [ ] Result includes `source_uri`, `chunk_strategy`, `page_number` per chunk
- [ ] Integration test: retrieve from real Supabase Vector, verify top-5 results
- [ ] `make lint` and `make test` pass

**Note on COHERE_API_KEY**: The dev `.env.dev` currently has `COHERE_API_KEY=` empty. Implement BGE-Reranker fallback first so the pipeline is functional. The Cohere key will be distributed separately — D-14.

[↑ Back to top](#-table-of-contents)

---

## 4. Sprint 4 Preview — Your Implementation Task

This starts after Phase D (Sprint 1–3) is complete:

| Task | Branch | Description | Depends on |
|------|--------|-------------|------------|
| E-8 | `feature/compressor-agent` | Context Compressor agent — token-budget context reduction before LLM generation | D-7, D-10 |

**Use Sprint 1 to read and understand:**
- `.claude/specs/agents/` — Compressor agent (Agent 4) interface contract
- `.claude/rules/60-agents.md` — LangGraph node pattern: `async def compressor_node(state: GraphState) -> GraphState`
  - Reads: `GraphState.retrieved_chunks`, writes: `GraphState.compressed_context`
- `.claude/rules/50-rag-system.md` — 4-stage retrieval stack (your D-10 to D-13 work feeds the compressor)

[↑ Back to top](#-table-of-contents)

---

## 5. Environment Setup

**Keys you need** (get from Mahesh/Bhavesh — all in `autorag-server/.env.dev`):

```bash
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Backend only — never in frontend/logs
DATABASE_URL=postgresql+asyncpg://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:6543/postgres?ssl=require
SUPABASE_DB_URL=postgresql://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:5432/postgres
COHERE_API_KEY=         # Empty for now — implement BGE fallback
```

**Services to start:**
```bash
docker compose up -d               # Redis + local PostgreSQL mirror
cd autorag-server && uv sync --all-groups
cd autorag-server && uv run uvicorn app.main:app --reload
```

[↑ Back to top](#-table-of-contents)

---

## 6. Dependencies

| Prerequisite | Owner | Status |
|---|---|---|
| D-2 DB schema bootstrap | Team 1 | ✅ DONE |
| D-1 FastAPI shell | Team 10 | Pending — blocks D-10 |
| D-3 SQLAlchemy models | Team 5 | Pending — blocks D-11 |

**Monitor**: D-10 is blocked until D-1 is done. D-11 and D-13 follow in sequence.

Teams depending on Team 6:
- Team 2 D-15/D-16 (evaluation) needs retrieval output to evaluate

[↑ Back to top](#-table-of-contents)

---

## 7. Day-1 Checklist

- [ ] Get `.env.dev` from Mahesh / Bhavesh
- [ ] Clone repo: `git checkout development`
- [ ] `cd autorag-server && uv sync --all-groups`
- [ ] `docker compose up -d` (verify Redis + PostgreSQL start)
- [ ] Read `.claude/rules/50-rag-system.md` — 4-stage retrieval is mandatory spec
- [ ] Read `.claude/docs/DB_SCHEMA.md` — understand `retrieval_chunks` table structure
- [ ] Monitor D-1 (Team 10) completion before starting D-10 implementation
- [ ] While waiting for D-1: plan chunking adapter interfaces (D-11 can be designed now)

[↑ Back to top](#-table-of-contents)

---

## 8. Key Files to Read First

| File | Why |
|------|-----|
| `.claude/rules/50-rag-system.md` | 4-stage retrieval stack spec — mandatory |
| `.claude/docs/DB_SCHEMA.md` | `retrieval_chunks` schema, vector table naming |
| `.claude/rules/30-database-postgres.md` | org_id scoping, UUID v7 |
| `.claude/rules/70-security.md` | PII masking before any retrieval write |
| `.claude/specs/agents/` | Builder agent (Agent 3) interface contract |

[↑ Back to top](#-table-of-contents)

---

## 9. Architecture Notes

- Team 6 implements agents: **Builder (3)** and **Compressor (4)** in the 9-agent loop
- Builder node: `async def builder_node(state: GraphState) -> GraphState`
  - Reads: `GraphState.chunks`, writes: `GraphState.retrieved_chunks`
- Compressor node: `async def compressor_node(state: GraphState) -> GraphState`
  - Reads: `GraphState.retrieved_chunks`, writes: `GraphState.compressed_context`
- Every node: must log `x_trace_id`, must mask PII before any write
- Multi-tenancy: every vector query must include `organization_id`
- Vector table isolation: `autorag_{pipeline_id}_{version}` — one table per pipeline version
- **Rule 86 — TokenGuardrail**: Before passing retrieved chunks into the context window, call `TokenGuardrail.check(token_count=len(chunks_tokens), budget_type=TokenBudgetType.CONTEXT, x_trace_id=state["x_trace_id"])`. This prevents context overflow that would bloat cost and hurt the Unified Score latency/cost penalty.

[↑ Back to top](#-table-of-contents)

---

## 10. 🚨 MANDATORY — Before You Raise a PR

> ⚠️ **CI will automatically block your merge if any of these fail.**
> Run every step locally BEFORE raising a PR. No exceptions.

---

### ✅ Step 1 — Lint Check
```bash
cd autorag-server
uv run ruff check app
```
🟢 **Expected:** `All checks passed!`
🔴 **If it fails:** Fix every ruff error before continuing. Do not suppress errors without understanding them.

---

### ✅ Step 2 — Run All Tests
```bash
uv run pytest tests/ -q
```
🟢 **Expected:** `X passed, 0 failed`
🔴 **If any test fails:** Fix your code. Do NOT raise a PR with failing tests.

---

### ✅ Step 3 — Type Check
```bash
uv run mypy app
```
🟢 **Expected:** `Success: no issues found`
🔴 **If it fails:** Add proper type annotations. Mypy errors = CI errors.

---

### ✅ Step 4 — Branch Rule *(non-negotiable)*

| ✅ DO | ❌ NEVER |
|---|---|
| PR → `development` branch | PR → `main` |
| Branch name: `feature/your-task` | PR → `testing` |
| One task per branch | Mix multiple tasks in one branch |

---

### 🏁 One-Line Final Check
```bash
cd autorag-server && uv run ruff check app && uv run pytest tests/ -q && uv run mypy app
```
> 💡 **If CI turns 🔴 red after your PR** — do NOT ask leads to merge. Fix the issue, push to the same branch, CI re-runs automatically.

[↑ Back to top](#-table-of-contents)

---

## 11. How to Update the Task Tracker

File: `.claude/TASK_TRACKER.md`

Update D-10, D-11, D-13 status as you complete each. Branch to `development` only.
Open PRs against `development` — never against `main` or `testing`.

[↑ Back to top](#-table-of-contents)

---

## 12. Questions?

Slack / WhatsApp → **Sohail Sheikh** (team lead) or **Mahesh Kumar** (coord)
Retrieval spec → `.claude/rules/50-rag-system.md`
Vector schema → `.claude/docs/DB_SCHEMA.md`

[↑ Back to top](#-table-of-contents)

---

## 13. ✅ Team 6 Master Checklist

> Copy into your PR description. Tick before requesting merge.

### D-10 — Observer Agent Node (Depends on D-7)
- [ ] `async def observer_node(state: GraphState) -> GraphState`
- [ ] Reads production latency, cost, and quality from Prometheus metrics
- [ ] Writes `needs_improvement: bool` and `failure_reason` to `GraphState`
- [ ] Emits `cost.threshold_exceeded` webhook if `CostGuardrail` breached
- [ ] `execution_trace` entry appended
- [ ] `make lint` + `make test` pass
- [ ] Task D-10 marked DONE in `.claude/TASK_TRACKER.md`

### D-11 — Prometheus Metrics Export
- [ ] All Rule 86 metrics exported: `autorag_agent_cost_usd_total`, `autorag_agent_latency_ms`, `autorag_agent_tokens_total`
- [ ] Provider metrics: `autorag_provider_failures_total`, `autorag_provider_switch_total`, `autorag_provider_rate_limit_total`
- [ ] Cache metrics: `autorag_cache_hits_total`, `autorag_cache_misses_total`
- [ ] Metrics exposed on port `8001` (NOT 9090 — that is Prometheus itself)
- [ ] No PII or query text in metric labels
- [ ] `make lint` + `make test` pass
- [ ] Task D-11 marked DONE in `.claude/TASK_TRACKER.md`

### D-13 — Context Compressor Agent Node
- [ ] `async def compressor_node(state: GraphState) -> GraphState`
- [ ] Reduces retrieved context to fit LLM token budget
- [ ] Calls `TokenGuardrail.check()` before any context expansion
- [ ] PII masking applied before write
- [ ] `execution_trace` entry appended
- [ ] `make lint` + `make test` pass
- [ ] Task D-13 marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate
- [ ] `uv run ruff check app` — zero errors
- [ ] `uv run pytest tests/ -q` — all pass
- [ ] `uv run mypy app` — no issues
- [ ] Branch: `development` (never `main` or `testing`)
- [ ] No PII in metric labels; no hardcoded port 9090 for worker metrics

[↑ Back to top](#-table-of-contents)