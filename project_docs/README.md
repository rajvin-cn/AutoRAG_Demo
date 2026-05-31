# project_docs — Formal Specifications & Sign-Offs

This folder contains official project documents — Business Requirements, Product Requirements, Architecture Specs, and team briefings.

## Structure

```
project_docs/
│
├── 1_Introduction/          # Introduction materials (require v3.0 refresh)
│   ├── AutoRAG_Beginner_Deck.pdf   (pending regeneration)
│   ├── AutoRAG_Vision_Deck.pdf     (pending regeneration)
│   └── AutoRAG_flow.jpeg           (may need update)
│
├── 2_BRD/                   # Business Requirements Document (v3.0)
│   ├── AutoRAG_BRD_v3_0.md  ← Current (markdown)
│   └── AutoRAG_BRD_v1_0.md  (archived, for reference only)
│
├── 3_PRD/                   # Product Requirements Document (v3.0)
│   ├── AutoRAG_PRD_v3_0.md  ← Current (markdown)
│   └── AutoRAG_PRD_v2_4.md  (archived, for reference only)
│
├── 4_Architecture/          # System Architecture & Design (v3.0)
│   ├── AutoRAG_Architecture_v3_0.md  ← Current (markdown)
│   └── AutoRAG_Architecture_v1_1.docx (archived, for reference only)
│
├── 5_HLD/                   # High-Level Design (v3.0)
│   ├── AutoRAG-HLD-v3_0.md  ← Current (markdown — converted from PNG)
│   └── AutoRAG-HLD.png      (archived diagram)
│
├── 6_LLD/                   # Low-Level Design (v3.0)
│   ├── AutoRAG-LLD-v3_0.md  ← Current (markdown)
│   └── AutoRAG-LLD-v1.0.md  (archived, for reference only)
│
├── Team Briefings/          # Team-specific briefings + assignment letters
│   ├── Team_1_Backend.pdf
│   ├── Team_5_LangGraph.pdf
│   └── ...
│
└── Sign-Offs/               # Approval records (Mahesh, Bhavesh, stakeholders)
    └── Phase_A_Approval.pdf
```

## Status — v3.0 Documentation Complete (31-May-2026)

✅ **All technical specification documents are v3.0 and finalized.**

⏳ **Introduction materials pending regeneration** (non-blocking):
- `1_Introduction/AutoRAG_Beginner_Deck.pdf` — Requires PowerPoint/Keynote source for v3.0 refresh
- `1_Introduction/AutoRAG_Vision_Deck.pdf` — Requires PowerPoint/Keynote source for v3.0 refresh  
- `1_Introduction/AutoRAG_flow.jpeg` — May need v3.0 update if architecture diagrams changed (requires Figma/Miro source)

These are introduction/marketing materials. The core technical specifications (BRD, PRD, Architecture, HLD, LLD) are complete and v3.0-aligned.

---

## Key Files & Folders (v3.0)

| File | Purpose | Format | Updated |
|------|---------|--------|---------|
| `2_BRD/AutoRAG_BRD_v3_0.md` | Business requirements, objectives, success metrics, risks | Markdown | ✓ 31-May-2026 |
| `3_PRD/AutoRAG_PRD_v3_0.md` | Feature specs, KPIs, success metrics | Markdown | ✓ May 2026 |
| `4_Architecture/AutoRAG_Architecture_v3_0.md` | System design, components, data flows | Markdown | ✓ May 2026 |
| `5_HLD/AutoRAG-HLD-v3_0.md` | Layers, architecture diagrams, data flow | Markdown | ✓ May 2026 |
| `6_LLD/AutoRAG-LLD-v3_0.md` | Database schemas, API contracts, algorithms | Markdown | ✓ May 2026 |
| `Team Briefings/` | Team-specific scope + acceptance criteria | PDF | - |
| `Sign-Offs/` | Approval signatures from leads (audit trail) | PDF | - |

## Document Versions

- **v1.0** — Initial frozen specification (Phase A/B)
- **v2.0** — Updated post-feedback (Phase B/C)
- **v2.4** — Previous stable version (legacy — archived)
- **v3.0** — Current active version (May 2026) — All documentation migrated to Markdown

**Format Change (v3.0):**
- All v3.0 docs are now **Markdown (.md)** for better version control and readability
- Old versions (.docx, .pdf) remain archived for reference only
- Markdown format includes glossaries and is fully searchable in Git

**What Changed in v3.0:**
- Consolidated infrastructure: Supabase (replaces RDS + Qdrant + S3)
- Unified API gateway: EURI (replaces separate Gemini/KiMi/Cohere keys)
- Explicit orchestration: LangGraph (replaces Celery task chains)
- Custom PII masking (replaces Presidio)
- Removed all v2.4 historical comparisons — clean v3.0 focus

**Rule**: v3.0 is now frozen for Phase 1 (MVP by 26 June 2026). Archives preserved for audit trail only.

## Getting Started with v3.0

**For Quick Understanding:**
1. Start with **HLD** (`5_HLD/AutoRAG-HLD-v3_0.md`) — Big picture, 5 layers, data flow
2. Then **Architecture** (`4_Architecture/AutoRAG_Architecture_v3_0.md`) — Component details
3. Then **PRD** (`3_PRD/AutoRAG_PRD_v3_0.md`) — Features and metrics
4. Finally **LLD** (`6_LLD/AutoRAG-LLD-v3_0.md`) — Implementation details

**By Role:**
- **Leads** → PRD v3.0 (scope, KPIs, phase targets)
- **Architects** → Architecture v3.0 + HLD v3.0 (system design)
- **Backend Engineers** → LLD v3.0 (schemas, algorithms, APIs)
- **Teams** → Team Briefing + PRD v3.0 (your scope + metrics)

## v3.0 Tech Stack (Frozen)

| Component | Technology |
|-----------|-----------|
| **Database** | Supabase PostgreSQL |
| **Vectors** | Supabase Vector (pgvector) |
| **Storage** | Supabase Storage |
| **Orchestration** | LangGraph |
| **Primary LLM** | Gemini Flash 3.5 |
| **Fallback LLM** | KiMi K2.6 |
| **API Gateway** | EURI (unified) |
| **Deployment** | AWS ECS Fargate |
| **Monitoring** | CloudWatch (Phase 1) + Prometheus/Grafana (Phase 2) |

## Related Docs

- [.claude/CLAUDE.md](../.claude/CLAUDE.md) — Engineering governance (v3.0)
- [.claude/PLAN.md](../.claude/PLAN.md) — 8-phase roadmap + team assignments
- [.claude/specs/](../.claude/specs/) — Frozen technical contracts (API, DB, GraphState)
- [README.md](../README.md) — Full project setup guide

## Notes

- v3.0 documentation is consistent across all 4 documents
- All glossaries use the same terminology (searchable across files)
- Zero references to deprecated technologies (Qdrant, Celery, RDS, S3/MinIO, Presidio, Claude/GPT-4o)
- All markdown files are Git-friendly and support side-by-side diffs
