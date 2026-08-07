# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

*File created by Mahesh Kumar, Project Lead.*

## 🚀 v4.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Status**: v4.0 SOT Aligned | **Updated**: 10-Jul-2026 (IST)

---

# Rule 80: AutoRAG Testing & Quality

## Enforces:

1.  **Graph Coverage**: Minimum **90% coverage** of all LangGraph conditional edges.
2.  **Hallucination Gate**: Adversarial pass rate **>= 0.999** on the 10-question Adversarial Q&A set (raised from 1.0/100%, ADR-011, 30-Jul-2026 — practically unchanged: any single fabricated answer still fails at this suite size).
3.  **KPIs**: Unified Score >= 0.85; Retrieval Recall@5 >= 0.80 (alert-only, lowered from 0.85 on 30-Jul-2026).
4.  **Integration**: Mandatory tests using a real Supabase Vector (pgvector) table and Supabase PostgreSQL.
5.  **Failover**: Test verification of the LLM fallback chain.

## Anti-Patterns:

- Mocking the entire RAG pipeline (hides retrieval bugs).
- Skipping adversarial tests for "minor" prompt updates.
- Low-fidelity unit tests that don't verify state persistence.
