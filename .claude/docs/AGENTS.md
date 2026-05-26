# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

# Agents — AutoRAG 9-Agent System

## Orchestration Layer

**LangGraph** state machine (Synchronous/Asynchronous nodes).

## Agent Inventory (v3.0)

| Agent                  | Node Type   | Role                                                        |
| ---------------------- | ----------- | ----------------------------------------------------------- |
| **Ingestion**          | Async       | PDF/OCR -> Advanced Chunking (Hierarchical/Late)            |
| **Query Rewriter**     | Sync        | Rewrites user query into multiple retrieval-optimized forms |
| **Builder**            | Async       | Embeds chunks ? Supabase Vector (pgvector) table                     |
| **Context Compressor** | Sync        | Reranks and prunes context to fit LLM window                |
| **Evaluator**          | Async       | 3-Layer Eval: Unified + RAGAS + Adversarial                 |
| **Observer**           | Conditional | Monitors logs/scores for drift and latency                  |
| **Diagnoser**          | Async       | 5-Type Root Cause analysis from Eval reasoning              |
| **Improver**           | Async       | Generates hyperparameter and prompt variants                |
| **Deployer**           | Async       | ECS Task update + health check gate                         |

## Decision Logic

- **Nodes**: Each agent is a discrete node in the graph.
- **Edges**: Conditional edges move from Evaluator -> Diagnoser if `Score < 0.70`.
- **Checkpointing**: Every node completion triggers a state save to PostgreSQL.
- **Streaming**: Node entry/exit events streamed via WebSockets to Dashboard.
