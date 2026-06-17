# Sprint 1 Starter Kit — Team 8 (Lead: Gopinadh Bapatla)

**Phase**: D — Sprint 2 (implementation) | Sprint 1 = security guardrails design
**Updated**: 17-Jun-2026 | **Prepared by**: Mahesh Kumar (Coord)
**Live Dashboard**: [autorag-task-tracker.html](../autorag-task-tracker.html) | **Execution Board**: [.claude/TASK_TRACKER.md](../../../.claude/TASK_TRACKER.md) | **Hub**: [7_Tasks/README.md](../README.md)

---

## 📋 Table of Contents

1. [Team Members](#1-team-members)
2. [What to Do Right Now](#2-what-to-do-right-now)
3. [Your Sprint 1 Tasks](#3-your-sprint-1-tasks)
4. [Sprint 2 Tasks](#4-sprint-2-tasks)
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
| Gopinadh Bapatla | Lead — Chunking + Reranker | @gopinadh |
| Adithya Boyapati | Cohere reranker + BGE fallback | @adithya |

[↑ Back to top](#-table-of-contents)

---

## 2. What to Do Right Now

1. **Pull latest** — `git checkout development && git pull origin development`
2. **Set up dev environment** — `cd autorag-server && uv sync --all-groups` + `docker compose up -d`
3. **Read retrieval spec** — `.claude/rules/50-rag-system.md` (4-stage stack) + `.claude/docs/DB_SCHEMA.md` (`parent_chunk_id` in `retrieval_chunks`)
4. **Design hierarchical chunker interface** — draft `HierarchicalChunker` and reranker method signatures while waiting for Sprint 2
5. **Monitor D-10 (Team 6)** — D-10 completing is your green light to start D-11 and D-14 in Sprint 2

[↑ Back to top](#-table-of-contents)

---

## 3. Your Sprint 1 Tasks

Team 8's implementation tasks are in **Sprint 2** (D-11 and D-14). During Sprint 1, your job is to:

1. Set up your development environment fully
2. Design the chunking adapter and reranker interfaces
3. Study the 4-stage retrieval spec so you are ready to build when Sprint 2 starts

### Sprint 1 Deliverable — Interface Design (no coding yet)

While waiting for D-10 (Team 6 vector client) to complete, design the interfaces for:

**D-11 — Chunking Adapters (Sprint 2)**

You will co-own D-11 with Team 6 (Sohail Sheikh). Your portion: **Hierarchical chunking**.

Design the `HierarchicalChunker` interface during Sprint 1:
- Parent chunk: full section (1024 tokens max)
- Child chunk: detail paragraphs (128 tokens max)
- `parent_chunk_id` foreign key linking child to parent in `retrieval_chunks` table
- Both parent and child stored with `chunk_strategy = "hierarchical"`

**D-14 — Cohere Rerank v3 (Sprint 2)**

Design the reranker interface during Sprint 1:
- `async def rerank(query: str, chunks: List[dict], top_k: int = 5) -> List[dict]`
- Cohere Rerank v3 as primary (uses `COHERE_API_KEY`)
- BGE-Reranker as fallback when `COHERE_API_KEY` is empty
- Returns re-ordered chunks with updated relevance scores

**Acceptance criteria for Sprint 1:**
- [ ] Development environment fully set up (uv, docker compose, env vars)
- [ ] Interface designs documented (can be comments or a design note — not production code yet)
- [ ] Both `.claude/rules/50-rag-system.md` and `.claude/docs/DB_SCHEMA.md` fully read and understood

[↑ Back to top](#-table-of-contents)

---

## 4. Sprint 2 Tasks

| Task | Branch | Description | Depends on |
|------|--------|-------------|------------|
| D-11 | `feature/chunking-adapters` | Hierarchical chunker (shared with Team 6) | D-10 (vector client) |
| D-14 | `feature/cohere-rerank` | Cohere Rerank v3 + BGE fallback | D-10 (vector client) |

Also contributes to **F-5** (Sprint 5): security hardening + gitleaks + bandit scan.

[↑ Back to top](#-table-of-contents)

---

## 5. Environment Setup

**Keys you need** (get from Mahesh/Bhavesh — all in `autorag-server/.env.dev`):

```bash
SUPABASE_URL=https://uibqmwoofkviwrqjwtji.supabase.co
SUPABASE_SERVICE_ROLE_KEY=eyJ...   # Backend only — never frontend
DATABASE_URL=postgresql+asyncpg://postgres.uibqmwoofkviwrqjwtji:autorag-db-dev@aws-1-ap-southeast-2.pooler.supabase.com:6543/postgres?ssl=require
COHERE_API_KEY=                    # Empty for now — implement BGE fallback first
```

**Services to start:**
```bash
docker compose up -d
cd autorag-server && uv sync --all-groups
cd autorag-server && uv run uvicorn app.main:app --reload
```

[↑ Back to top](#-table-of-contents)

---

## 6. Dependencies

| Prerequisite | Owner | Status |
|---|---|---|
| D-2 DB schema bootstrap | Team 1 | Sprint 1 |
| D-1 FastAPI shell | Team 10 | Sprint 1 |
| D-10 Supabase Vector client | Team 6 | Sprint 2 — blocks D-11 and D-14 |

**Note on COHERE_API_KEY**: Currently empty in `.env.dev`. Implement BGE-Reranker as primary fallback so D-14 is functional from day one. Cohere key will be distributed separately.

[↑ Back to top](#-table-of-contents)

---

## 7. Day-1 Checklist

- [ ] Get `.env.dev` from Mahesh / Bhavesh
- [ ] Clone repo: `git checkout development`
- [ ] `cd autorag-server && uv sync --all-groups`
- [ ] `docker compose up -d` (verify Redis + PostgreSQL start)
- [ ] Read `.claude/rules/50-rag-system.md` — 4-stage retrieval stack spec
- [ ] Read `.claude/docs/DB_SCHEMA.md` — `retrieval_chunks` table, `parent_chunk_id` column
- [ ] Read `.claude/rules/30-database-postgres.md` — org_id scoping, UUID v7
- [ ] Monitor D-10 (Team 6) completion — that unblocks D-11 and D-14

[↑ Back to top](#-table-of-contents)

---

## 8. Key Files to Read First

| File | Why |
|------|-----|
| `.claude/rules/50-rag-system.md` | 4-stage retrieval: Dense → Hybrid → Reranker → HyDE |
| `.claude/docs/DB_SCHEMA.md` | `retrieval_chunks` schema: `parent_chunk_id`, `chunk_strategy` |
| `.claude/rules/30-database-postgres.md` | org_id scoping, UUID v7 PKs |
| `.claude/rules/70-security.md` | PII masking before any chunk write |
| `.claude/specs/agents/` | Builder (Agent 3) + Compressor (Agent 4) contracts |

[↑ Back to top](#-table-of-contents)

---

## 9. Architecture Notes

- Team 8 implements: **Hierarchical chunking** (part of Agent 3 Builder) + **Cohere Reranker** (part of 4-stage retrieval)
- Chunking is inside the Builder node: `async def builder_node(state: GraphState) -> GraphState`
- Reranker is part of the retrieval pipeline called by the Builder node
- Every chunk written to Supabase Vector must include: `source_uri`, `chunk_strategy`, `page_number`
- Multi-tenancy: every vector query must include `organization_id`
- PII masking (Team 7) runs before any chunk is stored
- **Rule 86 — TokenGuardrail**: Hierarchical chunking must not produce chunks that collectively exceed `MAX_CONTEXT_TOKENS`. After building the chunk list, call `TokenGuardrail.check()` before writing to Supabase Vector. The reranker prompt must also stay within `MAX_PROMPT_TOKENS`. Both limits come from env vars — never hardcode token ceilings.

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

Update D-11 and D-14 status in Sprint 2 when complete. Branch: `development` only.

[↑ Back to top](#-table-of-contents)

---

## 12. Questions?

Slack / WhatsApp → **Gopinadh Bapatla** (team lead) or **Mahesh Kumar** (coord)
Retrieval spec → `.claude/rules/50-rag-system.md`
Chunking schema → `.claude/docs/DB_SCHEMA.md`

[↑ Back to top](#-table-of-contents)

---

## 13. ✅ Team 8 Master Checklist

> Copy into your PR description. Tick before requesting merge.

### Sprint 1 — Security Guardrails Design
- [ ] Read `.claude/rules/ai-guardrails.md` (all 14 rules)
- [ ] Read `.claude/security/guardrails/policies/` (PII, hallucination, compliance)
- [ ] Design PII scan integration point in ingestion pipeline
- [ ] Design prompt injection detection strategy
- [ ] Share design with Mahesh for review before Sprint 2 implementation

### D-11 — PII Scan Integration (Sprint 2 — shared with Team 6)
- [ ] Align interface with Team 6 (Sohail) on where PII scan runs in ingestion flow
- [ ] Custom PII Detection function masks: emails, phone numbers, tokens, passwords, credentials
- [ ] No unmasked PII enters `GraphState`, Supabase Storage, or `retrieval_chunks`
- [ ] Audit event `pii_detected` inserted to `audit_log` when PII found
- [ ] `make lint` + `make test` pass
- [ ] Task D-11 marked DONE in `.claude/TASK_TRACKER.md`

### D-14 — Adversarial Evaluation + Guardrails (Sprint 2)
- [ ] 10-question adversarial Q&A benchmark loaded from `security/guardrails/test-datasets/adversarial-qa.json`
- [ ] 100% pass rate required — any fabricated answer = `adversarial_pass_rate < 1.0` = hard block
- [ ] Jailbreak resistance tests from `security/guardrails/test-datasets/jailbreak-prompts.json`
- [ ] `guardrail_blocked` and `guardrail_block_reason` fields written to `GraphState`
- [ ] All guardrail events written to `audit_log` (INSERT-only)
- [ ] `make lint` + `make test` pass
- [ ] Task D-14 marked DONE in `.claude/TASK_TRACKER.md`

### Pre-PR Gate
- [ ] `uv run ruff check app` — zero errors
- [ ] `uv run pytest tests/ -q` — all pass
- [ ] `uv run mypy app` — no issues
- [ ] Branch: `development` (never `main` or `testing`)
- [ ] No PII in logs, checkpoints, or GraphState; guardrails fail closed (not open)

[↑ Back to top](#-table-of-contents)