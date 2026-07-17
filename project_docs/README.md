# project_docs — Formal Specifications & Sign-Offs

**Updated**: 17-Jul-2026 | **Version**: v3.0

This folder contains official project documents — Business Requirements, Product Requirements, Architecture Specs, High-Level Design, and Low-Level Design. These are the formal signed-off deliverables for AutoRAG Architect v3.0.

## Structure

```
project_docs/
│
├── README.md                ← THIS FILE
├── PROJECT_TREE.md          ← Master file/folder reference for the whole repo
│
├── 1_Introduction/          # Introduction materials (v3.0)
│   └── Introduction.md             ← Consolidated v3.0 markdown
│
├── 2_BRD/                   # Business Requirements Document (v3.0)
│   └── AutoRAG_BRD_v3_0.md  ← Current (markdown)
│
├── 3_PRD/                   # Product Requirements Document (v3.0)
│   └── AutoRAG_PRD_v3_0.md  ← Current (markdown)
│
├── 4_Architecture/          # System Architecture & Design (v3.0)
│   └── AutoRAG_Architecture_v3_0.md  ← Current (markdown)
│
├── 5_HLD/                   # High-Level Design (v3.0)
│   └── AutoRAG-HLD-v3_0.md  ← Current (markdown)
│
└── 6_LLD/                   # Low-Level Design (v3.0)
    └── AutoRAG-LLD-v3_0.md  ← Current (markdown)
```

> **Sprint execution materials** (per-team starter kits) were removed 17-Jul-2026 — the
> project is 107/107 complete and they're no longer needed. Task tracker and team
> assignments: [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md).

---

## Status — PROJECT 107/107 COMPLETE (10-Jul-2026)

✅ **ALL PHASES COMPLETE.** Phase D: 38/38 (100%). Phase E: 17/17 (100%). Phase F: 21/21 (100%). Phase G: 6/6 (100%). Total: **107/107 tasks** ✅

> **Caveat (12-Jul-2026)**: a line-by-line audit of `3_PRD/AutoRAG_PRD_v3_0.md` and
> `5_HLD/AutoRAG-HLD-v3_0.md` found task **E-6** ("Pipeline Progress — `/dashboard/[id]`") marked ✅
> in both documents and in `.claude/TASK_TRACKER.md`, but the route does not exist in
> `autorag-client/app/dashboard/` (only `page.tsx`, no `[id]/page.tsx`). This 107/107 figure has not
> been independently re-verified task-by-task against the live codebase — treat it as the tracker's
> self-reported status, not a code-verified count, until E-6 is resolved and a fuller spot-check is
> done.

**Sprint Progress:**

| Sprint | Phase | Key Tasks | Description | Status |
|--------|-------|-----------|-------------|--------|
| Sprint 1+2 | D | D-1 to D-16, D-20 to D-38 | FastAPI shell, LangGraph, vector DB, chunking, eval stack, infra, ECS | ✅ DONE (38/38) |
| Sprint 3 | D | D-5, D-6, D-18 | Document parser, PII masking, deploy gate | ✅ DONE |
| Sprint 4 | E | E-1 ✅ to E-17 | Closed-loop agents + Dashboard + Auth UI + MLflow | ✅ DONE (17/17) |
| Sprint 5+6 | F | F-1 to F-21 ✅ | Production hardening + Blue-Green + Observer + Dashboard screens + Launch | ✅ DONE (21/21) |
| Phase G | G | G-1 to G-6 ✅ | Observability & Operational Excellence — SLOs, runbooks, tenant metrics, Grafana AIOps dashboard, quality drift | ✅ DONE (6/6) |

**Live tracker:** `project_docs/autorag-task-tracker.html` — all 107 tasks, phases A–G
**Execution board:** [`.claude/TASK_TRACKER.md`](../.claude/TASK_TRACKER.md)

---

## Key Files (v3.0)

| File | Purpose | Updated |
|------|---------|---------|
| `2_BRD/AutoRAG_BRD_v3_0.md` | Business requirements, objectives, success metrics, risks | 12-Jul-2026 |
| `3_PRD/AutoRAG_PRD_v3_0.md` | Feature specs, KPIs, success metrics | 12-Jul-2026 |
| `4_Architecture/AutoRAG_Architecture_v3_0.md` | System design, components, data flows | 12-Jul-2026 |
| `5_HLD/AutoRAG-HLD-v3_0.md` | Layers, architecture diagrams, data flow | 12-Jul-2026 |
| `6_LLD/AutoRAG-LLD-v3_0.md` | Database schemas, API contracts, algorithms | 12-Jul-2026 |

## Document Versions

- **v1.0** — Initial frozen specification (Phase A/B)
- **v2.0** — Updated post-feedback (Phase B/C)
- **v2.4** — Previous stable version (archived)
- **v3.0** — Current active version — all documentation in Markdown

**What Changed in v3.0:**
- Consolidated infrastructure: Supabase (replaces RDS + Qdrant + S3)
- Unified API gateway: EURI (replaces separate Gemini/KiMi/Cohere keys)
- Explicit orchestration: LangGraph (replaces Celery task chains)
- Custom PII Detection & Masking Functions (replaces Presidio)
- Clean v3.0 focus — all v2.4 historical comparisons removed

**Rule**: v3.0 is frozen for Phase 1 (MVP by 26-Jun-2026). Archives preserved for audit trail only.

## Getting Started

**By Role:**
- **New joiner** → root [README.md](../README.md)'s Quick Start section — start here (no `.env.example`/`ONBOARDING.md` templates exist; get real files from your lead)
- **Leads** → `3_PRD/AutoRAG_PRD_v3_0.md` (scope, KPIs, phase targets)
- **Architects** → `4_Architecture/AutoRAG_Architecture_v3_0.md` + `5_HLD/AutoRAG-HLD-v3_0.md`
- **Backend Engineers** → `6_LLD/AutoRAG-LLD-v3_0.md` (schemas, APIs, algorithms)
- **Sprint teams** → [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) (per-team starter kits removed 17-Jul-2026 — project complete)

**Quick reading order:**
1. **HLD** (`5_HLD/`) — Big picture, 5 layers, data flow
2. **Architecture** (`4_Architecture/`) — Component details
3. **PRD** (`3_PRD/`) — Features and metrics
4. **LLD** (`6_LLD/`) — Implementation details

## v3.0 Tech Stack (Frozen)

| Component | Technology |
|-----------|-----------|
| **Database** | Supabase PostgreSQL |
| **Vectors** | Supabase Vector (pgvector) |
| **Storage** | Supabase Storage |
| **Orchestration** | LangGraph |
| **Primary LLM** | Gemini Flash 3.5 |
| **Fallback LLM** | KiMi K2.6 → Gemini 3.5 |
| **Embeddings** | Gemini Embedding 2 (768-dim) |
| **Reranking** | Cohere Rerank v3 → BGE fallback |
| **API Gateway** | EURI (unified) |
| **Deployment** | AWS ECS Fargate |
| **Monitoring** | Prometheus + Grafana |

## Related Docs

- [.claude/CLAUDE.md](../.claude/CLAUDE.md) — Engineering governance contract (v3.0)
- [.claude/PLAN.md](../.claude/PLAN.md) — 7-phase roadmap (A–G) + 28-engineer team matrix
- [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) — Single source of truth for task status
- [.claude/specs/](../.claude/specs/) — Frozen technical contracts (API, DB, GraphState)
- [README.md](../README.md) — Full project setup guide
- `project_docs/autorag-task-tracker.html` — HTML task board (107 tasks)

## Notes

- v3.0 documentation is consistent across all 6 documents (BRD, PRD, Architecture, HLD, LLD, and ADR index)
- All glossaries use the same terminology (searchable across files)
- Zero references to deprecated technologies (Qdrant, Celery, RDS, S3/MinIO, Presidio, OpenAI/Claude)
- All markdown files are Git-friendly and support side-by-side diffs
- Sprint execution materials (per-team starter kits) removed 17-Jul-2026 — project complete; task tracker lives in `.claude/TASK_TRACKER.md`, not here
