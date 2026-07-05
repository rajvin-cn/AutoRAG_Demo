# project-guides — Core Team Documentation

**Version:** v3.0 | **Updated:** 03-Jul-2026 (IST)
**Project:** AutoRAG Architect | **Teams:** 10 | **Contributors:** 28

This folder is the **team knowledge hub** — onboarding guides, git workflow, task tracking, UI design system, and per-team starter kits.

---

## Quick Navigation

```
project-guides/
│
├── ONBOARDING.md                                     # ⭐ START HERE — Day 1 setup + reading order
├── PROJECT_TREE.md                                   # Every folder and file in the repo explained
├── Git_Branching_Strategy_and_Team_Workflow_Guide.md # Branch model, PR process, commit conventions
├── Frontend-Engineering-Handbook-v2.0.md             # Frontend design system SOT (36 chapters: colors, typography, all page specs)
├── autorag-task-tracker.html                         # 📊 Live HTML task board — open in browser
│
├── team-1/STARTER_KIT.md    — Infrastructure & DevOps       (Lead: Ashish Singh)
├── team-2/STARTER_KIT.md    — Evaluation & Quality Gate     (Lead: Mrityunjay)
├── team-3/STARTER_KIT.md    — Query Rewriter & MLflow       (Lead: Vansh)
├── team-4/STARTER_KIT.md    — LangGraph Orchestration       (Lead: Vanishree)
├── team-5/STARTER_KIT.md    — Ingestion & Embeddings        (Lead: Vishal Prasad)
├── team-6/STARTER_KIT.md    — Vector DB & Hybrid Search     (Lead: Sohail Sheikh)
├── team-7/STARTER_KIT.md    — Document Parser & PII Masking (Lead: Santosh Kumar Biswal)
├── team-8/STARTER_KIT.md    — Chunking & Reranking          (Lead: Gopinadh Bapatla)
├── team-9/STARTER_KIT.md    — Frontend Engineering          (Lead: Saurabh Kumar)
└── team-10/STARTER_KIT.md   — FastAPI Shell & Deploy Gate   (Lead: Mahesh Kumar)
```

---

## What Each File Does

| File | Purpose |
|------|---------|
| `ONBOARDING.md` | **⭐ START HERE** — Join the team in 30 min. Account setup, repo access, dev environment, first commit, team reading order. |
| `PROJECT_TREE.md` | Full annotated map of every folder and file in the repository. Essential for navigating the codebase. |
| `Git_Branching_Strategy_and_Team_Workflow_Guide.md` | Git workflow reference: branch model (`feature → development → staging → main`), PR process, branch naming, commit message format, merge strategy. |
| `Frontend-Engineering-Handbook-v2.0.md` | Frontend SOT: color palette (`#7C3AED` accent, `#030712` bg), typography (Inter + JetBrains Mono), spacing, animation standards, 36-chapter screen specs (Ch 22-34 = Retrieve/Eval/Deploy/Audit/Settings/Observer/Diagnose/Improve/Experiments/Documents/Knowledge/Health/History), component folder map, Definition of Done. |
| `autorag-task-tracker.html` | Live HTML task board — open in any browser. Shows all 92 tasks across Phase A–F, sprint boards, team assignments, KPI gates, dependency flow. |

### Team Starter Kits

Each team has a `STARTER_KIT.md` that includes: ownership scope, sprint tasks with acceptance criteria, architecture overview, environment setup, PR step-by-step guide, and a master checklist.

| Folder | Team Focus | Tasks |
|--------|-----------|-------|
| `team-1/` | Terraform IaC, ECS Fargate, CI/CD pipelines, Prometheus metrics | D-2 ✅, D-26 ✅, D-27 ✅, D-28 ✅, F-1 to F-4, F-6, F-9, F-11 ✅, F-13 ✅ |
| `team-2/` | Unified Score, RAGAS metrics, adversarial eval | D-15 ✅, D-16 ✅, D-17 ✅ |
| `team-3/` | Query Rewriter agent, MLflow tracking, LLM cost tracking | E-3 ✅, E-7 ✅, E-15 ✅, E-16 ✅, E-17 ✅ |
| `team-4/` | LangGraph workflow graph, GraphState, checkpoints | D-7 ✅, D-8 ✅, D-9 ✅, E-1 ✅, E-2 ✅ |
| `team-5/` | Ingestion pipeline, Gemini embeddings, Storage | D-3 ✅, D-5 ✅, D-12 ✅, F-12 ✅ |
| `team-6/` | pgvector client, chunking adapters, hybrid search | D-10 ✅, D-11 ✅, D-13 ✅, D-14 ✅, E-8 ✅ |
| `team-7/` | Document parser (PDF/DOCX/TXT), PII masking | D-5 ✅, D-6 ✅ |
| `team-8/` | LateChunker, Cohere Rerank v3 + BGE fallback | D-11 ✅, D-14 ✅ |
| `team-9/` | Next.js dashboard, Configurator wizard, auth UI | E-4 ✅, E-5 ✅, E-6 ✅, E-9 ✅ to E-14 ✅ |
| `team-10/` | FastAPI shell, Audit Log API, Deploy Gate, Sprint 1 audit sweep | D-1 ✅, D-4 ✅, D-18 ✅, D-20 ✅, D-21 ✅, D-22 ✅, D-23 ✅, D-24 ✅, D-25 ✅, D-29 ✅ |

---

## Getting Started (New Team Member)

**Path to first commit:**
1. Read `ONBOARDING.md` (30 min)
2. Run `make setup` from repo root (5 min)
3. Open `autorag-task-tracker.html` in browser — find your team and tasks
4. Read your `team-N/STARTER_KIT.md` (15 min)
5. Review `Git_Branching_Strategy_and_Team_Workflow_Guide.md` for branch + PR process (10 min)
6. Ask Mahesh or Bhavesh for: GitHub org access, `.env` values, team assignment
7. Create your first feature branch and submit a PR

**"What is...?" quick lookup:**

| Question | Read... |
|----------|---------|
| What's the project? | `ONBOARDING.md` → Section 1 |
| How do I set up locally? | `ONBOARDING.md` → Section 5 |
| What are my tasks? | `autorag-task-tracker.html` → find your team |
| What exactly do I build? | `team-N/STARTER_KIT.md` → Sprint Tasks section |
| How do I branch and PR? | `Git_Branching_Strategy_and_Team_Workflow_Guide.md` |
| What files exist where? | `PROJECT_TREE.md` |
| Frontend colors/components? | `Frontend-Engineering-Handbook-v2.0.md` |
| What are the coding rules? | `.claude/rules/coding-standards.md` |

---

## Related Docs

- [.claude/CLAUDE.md](../.claude/CLAUDE.md) — Master engineering governance contract (18 coding rules, forbidden patterns, deployment gate)
- [.claude/PLAN.md](../.claude/PLAN.md) — 6-phase roadmap (Phase A–F) + 28-engineer team matrix
- [.claude/TASK_TRACKER.md](../.claude/TASK_TRACKER.md) — Single SOT for all task statuses (machine-readable)
- [README.md](../README.md) — Full project documentation (setup, architecture, team table)

---

*AutoRAG Architect v3.0 — Euron Consulting | 03-Jul-2026 (IST)*
