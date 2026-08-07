# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

*File created by Mahesh Kumar, Project Lead.*

## 🚀 v4.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Status**: v4.0 SOT Aligned | **Updated**: 05-Jul-2026 (IST)

---

---

name: create-rag-pipeline
description: Build or extend an AutoRAG pipeline component (ingestion, advanced chunking, embedding, hybrid retrieval, generation)

---

# Create RAG Pipeline Skill

## Goal

Build or extend an AutoRAG pipeline component following the v3.0 separation of concerns.

## Steps

1. Ask for: which pipeline stage (Ingestion, Builder, Evaluator, Query Rewriter, Context Compressor).
2. For **ingestion**: implement Advanced Chunking (Semantic, Hierarchical, or Late Chunking based on document type).
3. For **embedding**: use Gemini Embedding 2 (768-dim) — the only approved embedding model.
4. For **retrieval**: implement the 4-stage method: Dense -> Hybrid -> Cross-encoder Reranker -> HyDE.
5. For **generation**: wrap all generation inside the 3-layer evaluation stack (Unified Score, RAGAS, Adversarial).
6. Log all events to the `audit_log` with one of the 14 approved event types.
7. Add unit tests: minimum 80% coverage.

## Quality rules

- Enforce `Faithfulness < 0.70` (raised from 0.5, ADR-011) blocks deployment.
- Store embeddings in Supabase Vector (pgvector) with `chunk_strategy` in payload.
- LangGraph checkpointing to PostgreSQL is not yet wired (no `checkpoints` table exists — MEMORY.md L-015/L-020); design new state fields with future checkpoint compatibility in mind, but do not assume a live checkpoint store today.
- Keep prompt templates in `/prompts` folder, not inline.
