# project_docs — Formal Specifications & Sign-Offs

This folder contains official project documents — Business Requirements, Product Requirements, Architecture Specs, and Sprint execution materials.

## Structure

```
project_docs/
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
├── 6_LLD/                   # Low-Level Design (v3.0)
│   └── AutoRAG-LLD-v3_0.md  ← Current (markdown)
│
└── 7_Tasks/                 # Sprint execution materials
    ├── README.md                    ← Task execution hub — find your team's kit here
    ├── autorag-task-tracker.html    ← Live HTML tracker (all phases A–F, 72 tasks)
    ├── sprint-1/            ← Active sprint — starter kits for all 10 teams
    │   ├── SPRINT1_STARTER_KIT_TEAM1.md
    │   ├── SPRINT1_STARTER_KIT_TEAM2.md
    │   ├── SPRINT1_STARTER_KIT_TEAM3.md
    │   ├── SPRINT1_STARTER_KIT_TEAM4.md
    │   ├── SPRINT1_STARTER_KIT_TEAM5.md
    │   ├── SPRINT1_STARTER_KIT_TEAM6.md
    │   ├── SPRINT1_STARTER_KIT_TEAM7.md
    │   ├── SPRINT1_STARTER_KIT_TEAM8.md
    │   ├── SPRINT1_STARTER_KIT_TEAM9.md
    │   └── SPRINT1_STARTER_KIT_TEAM10.md
    ├── sprint-2/            ← Phase D (D-8 to D-14) — queued
    ├── sprint-3/            ← Phase D (D-15 to D-18) — queued
    ├── sprint-4/            ← Phase E (E-1 to E-8) — queued
    └── sprint-5/            ← Phase F (F-1 to F-9) — queued
```

## Status — Phase D ACTIVE (17-Jun-2026) | Rule 86 implemented

✅ **Phases A, B, C — 100% COMPLETE.** 27 tasks done (A=6, B=7, C=12, D-1=1, D-2=1). Phase D now active — 11 audit-fix tasks added (D-19 to D-29) on 17-Jun-2026.

**Sprint Schedule:**

| Sprint | Phase | Tasks | Description | Status |
|--------|-------|-------|-------------|--------|
| Sprint 1 | D | D-1 to D-7 + D-19 to D-29 | FastAPI shell, DB schema, LangGraph core + audit fixes (infra, backend, frontend) | 🔵 ACTIVE |
| Sprint 2 | D | D-8 to D-14 | Vector DB, chunking, embeddings, reranking | ⏳ Queued |
| Sprint 3 | D | D-15 to D-18 | Evaluation stack + deploy gate | ⏳ Queued |
| Sprint 4 | E | E-1 to E-8 | Closed-loop agents (incl. Query Rewriter, Compressor) + Dashboard + MLflow | ⏳ Queued |
| Sprint 5 | F | F-1 to F-9 | Production hardening + Blue-Green + Observer agent + Launch | ⏳ Queued |

**Live tracker:** [`7_Tasks/autorag-task-tracker.html`](7_Tasks/autorag-task-tracker.html)
**Execution board:** [`.claude/TASK_TRACKER.md`](../.claude/TASK_TRACKER.md)

---

## Key Files (v3.0)

| File | Purpose | Updated |
|------|---------|---------|
| `2_BRD/AutoRAG_BRD_v3_0.md` | Business requirements, objectives, success metrics, risks | 31-May-2026 |
| `3_PRD/AutoRAG_PRD_v3_0.md` | Feature specs, KPIs, success metrics | May 2026 |
| `4_Architecture/AutoRAG_Architecture_v3_0.md` | System design, components, data flows | May 2026 |
| `5_HLD/AutoRAG-HLD-v3_0.md` | Layers, architecture diagrams, data flow | May 2026 |
| `6_LLD/AutoRAG-LLD-v3_0.md` | Database schemas, API contracts, algorithms | May 2026 |
| `7_Tasks/README.md` | Task execution hub — team-to-kit navigation index | 17-Jun-2026 |
| `7_Tasks/autorag-task-tracker.html` | Live HTML task tracker — all 72 tasks, phases A–F | 17-Jun-2026 |
| `7_Tasks/sprint-1/` | Sprint 1 starter kits for all 10 teams | 17-Jun-2026 |

## Document Versions

- **v1.0** — Initial frozen specification (Phase A/B)
- **v2.0** — Updated post-feedback (Phase B/C)
- **v2.4** — Previous stable version (archived)
- **v3.0** — Current active version — all documentation in Markdown

**What Changed in v3.0:**
- Consolidated infrastructure: Supabase (replaces RDS + Qdrant + S3)
- Unified API gateway: EURI (replaces separate Gemini/KiMi/Cohere keys)
- Explicit orchestration: LangGraph (replaces Celery task chains)
- Custom PII masking (replaces Presidio)
- Clean v3.0 focus — all v2.4 historical comparisons removed

**Rule**: v3.0 is frozen for Phase 1 (MVP by 26-Jun-2026). Archives preserved for audit trail only.

## Getting Started

**By Role:**
- **New joiner** → [`project-guides/ONBOARDING.md`](../project-guides/ONBOARDING.md) — start here
- **Leads** → `3_PRD/AutoRAG_PRD_v3_0.md` (scope, KPIs, phase targets)
- **Architects** → `4_Architecture/AutoRAG_Architecture_v3_0.md` + `5_HLD/AutoRAG-HLD-v3_0.md`
- **Backend Engineers** → `6_LLD/AutoRAG-LLD-v3_0.md` (schemas, APIs, algorithms)
- **Sprint 1 teams** → [`7_Tasks/README.md`](7_Tasks/README.md) — find your team's kit, then open your `SPRINT1_STARTER_KIT_TEAM{N}.md`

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
| **Embeddings** | Gemini Embedding 2 |
| **Reranking** | Cohere Rerank v3 → BGE fallback |
| **API Gateway** | EURI (unified) |
| **Deployment** | AWS ECS Fargate |
| **Monitoring** | Prometheus + Grafana |

## Related Docs

- [.claude/CLAUDE.md](../.claude/CLAUDE.md) — Engineering governance contract (v3.0)
- [.claude/PLAN.md](../.claude/PLAN.md) — 6-phase roadmap (A–F) + 28-engineer team matrix
- [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) — Single source of truth for task status
- [.claude/specs/](../.claude/specs/) — Frozen technical contracts (API, DB, GraphState)
- [README.md](../README.md) — Full project setup guide
- [project-guides/ONBOARDING.md](../project-guides/ONBOARDING.md) — New joiner guide

## Notes

- v3.0 documentation is consistent across all 5 documents (BRD, PRD, Architecture, HLD, LLD)
- All glossaries use the same terminology (searchable across files)
- Zero references to deprecated technologies (Qdrant, Celery, RDS, S3/MinIO, Presidio, Claude/GPT-4o)
- All markdown files are Git-friendly and support side-by-side diffs
- `7_Tasks/` is the single home for sprint execution materials — do not place task files elsewhere
