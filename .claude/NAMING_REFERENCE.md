# AutoRAG Task Naming — Phase A-F + Sequential

**Status**: Active (29-May-2026)
**Authority**: TASK_TRACKER.md is the single source of truth

---

## Naming Convention

**Format**: `[Phase]-[Task#]`

Example: `D-2` = **Phase D**, **Task 2** (Alembic migrations bootstrap)

---

## Phase Mapping

| Phase | Name | Task Range | Status |
|-------|------|-----------|--------|
| **A** | Architecture & Design | A-1 to A-6 | ✅ Complete |
| **B** | Foundation & Governance | B-1 to B-7 | ✅ Complete |
| **C** | Platform Setup & Team Readiness | C-1 to C-9 | 🟡 90% (3 blockers) |
| **D** | Core Implementation | D-1 to D-18 | ⏳ Wave 1-3 queued |
| **E** | Integration & Testing | E-1 to E-6+ | ⏳ Queued after Phase D |
| **F** | Production Readiness & Launch | F-1 to F-8+ | ⏳ Queued after Phase E |

---

## Phase D Task Breakdown (18 total tasks)

### Wave 1 (Starts 01-Jun-2026 after C-8, C-9, D-2 resolved)

| Range | Purpose | Teams |
|-------|---------|-------|
| **D-1 to D-6** | Backend API + Database schemas | Team 1, Team 5, Team 10, Team 7 |
| **D-7 to D-9** | LangGraph orchestration | Team 4 |
| **D-10 to D-14** | Vector DB + Retrieval | Team 6, Team 8, Team 5 |
| **D-15 to D-18** | Evaluation stack (3-layer) | Team 2, Team 10 |

### Critical Blockers in Phase D

| Task | Name | Blocker For |
|------|------|---|
| **D-2** | Alembic migrations | D-3, D-4, D-5, D-6 (all schemas depend on this) |
| **D-7** | LangGraph GraphState | D-8, D-9, E-1, E-2 (all agent orchestration depends) |
| **D-15** | Unified Score | D-16, D-17, D-18 (evaluation gate depends) |

---

## Old → New Mapping (Reference Only)

| Old ID | New ID | Task | Phase |
|--------|--------|------|-------|
| P3-1 | D-1 | FastAPI shell | Phase D |
| P3-2 | D-2 | Alembic bootstrap | Phase D |
| P3-3 | D-3 | Core SQL tables | Phase D |
| P3-4 | D-4 | audit_log | Phase D |
| P3-5 | D-5 | Document parser | Phase D |
| P3-6 | D-6 | PII masking | Phase D |
| P6-1 | D-7 | LangGraph schema | Phase D |
| P6-2 | D-8 | Graph checkpointing | Phase D |
| P6-3 | D-9 | Retry edges | Phase D |
| P4-1 | D-10 | Supabase Vector | Phase D |
| P4-2 | D-11 | Chunking adapters | Phase D |
| P4-3 | D-12 | Embeddings | Phase D |
| P4-4 | D-13 | Hybrid search | Phase D |
| P4-5 | D-14 | Cohere Rerank | Phase D |
| P5-1 | D-15 | Unified Score | Phase D |
| P5-2 | D-16 | RAGAS metrics | Phase D |
| P5-3 | D-17 | Adversarial tests | Phase D |
| P5-4 | D-18 | Deploy gate | Phase D |
| P8-1 | E-1 | Diagnoser | Phase E |
| P8-2 | E-2 | Improver | Phase E |
| P8-3 | E-3 | MLflow | Phase E |

---

## Communication

When discussing a task:

| Old Way (❌ Confusing) | New Way (✅ Clear) |
|---|---|
| "P3-2 is blocked" | "D-2 (Alembic) is blocked — Phase D blocker" |
| "When does P6 start?" | "When does D-7 (LangGraph) start? — End of Wave 1" |
| "Which phase is P5?" | "D-15 through D-18 are Phase D Evaluation tasks" |

---

## Implementation Rules

1. **All new references**: Use Phase-based naming (D-2, not P3-2)
2. **Commit messages**: `docs(tracker): update D-2 status ✅`
3. **Team communication**: "Phase D Task 2" or "D-2" (both acceptable)
4. **No mixing**: Never use both old (P3-2) and new (D-2) in the same document

---

**Authority**: TASK_TRACKER.md is the canonical reference
**Last updated**: 29-May-2026 (IST)
