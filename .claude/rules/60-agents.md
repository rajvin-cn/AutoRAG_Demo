# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

# Rule 60: AutoRAG Agents

## Enforces:

1.  **Orchestration**: Mandatory **LangGraph** state machine (explicit nodes and conditional edges).
2.  **Persistence**: `PostgresSaver` for in-flight state checkpointing.
3.  **Node Pattern**: All agents must be `async def`, pii-masked, and log their `X-Trace-ID`.
4.  **Loop Logic**: The autonomous improvement cycle (Observer -> Diagnoser -> Improver) must be deterministic.
5.  **Failover**: Mandatory chain: Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5.

## Anti-Patterns:

- Standalone async tasks that bypass the LangGraph graph for agent logic.
- Hard-coded next-step logic inside an agent instead of using Graph edges.
- Unmasked PII entering the LangGraph state.
