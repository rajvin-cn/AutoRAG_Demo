# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Rule 10: AutoRAG Backend (FastAPI)

## Enforces:

1.  **Endpoints**: Adherence to the **14 core REST endpoints** spec.
2.  **Logic**: Thin routes; all agent orchestration delegated to the LangGraph service layer.
3.  **PII Safety**: Mandatory Microsoft Presidio masking at the request boundary.
4.  **Concurrency**: Strict use of `async/await` for all I/O and graph operations.
5.  **Failover**: Implement the Claude -> GPT-4o -> Local Ollama failover chain.

## Anti-Patterns:

- Synchronous LLM calls that block the event loop.
- Exposing raw PII in error messages or logs.
- Mixing RAG retrieval logic directly into route handlers.
