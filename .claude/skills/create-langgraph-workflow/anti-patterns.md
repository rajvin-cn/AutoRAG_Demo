# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# LangGraph Anti-Patterns

- **Direct Node Calls**: Never invoke an agent function directly from another agent; always route through the Graph.
- **State Pollution**: Storing large, raw document objects in the state. Only store URIs and metadata.
- **Missing Checkpoints**: Running async loops without a persistence layer.
- **Opaque Errors**: Swallowing exceptions inside a node; always raise and let the graph handle the `__error__` edge.
- **Manual Retries**: Using `while` loops for LLM retries instead of LangGraph's native `RetryPolicy`.
