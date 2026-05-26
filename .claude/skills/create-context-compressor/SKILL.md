# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create Context Compressor Skill

## Purpose

Build the Context Compressor node to prune and rerank context before the final generation call.

## Requirements

- **Pruning**: Remove chunks that have a similarity score `< 0.70` after reranking.
- **Window Fitting**: Ensure total tokens across all chunks fits within the LLM context window (leave 20% buffer).
- **Format**: Maintain the `---CHUNK {id}---` delimiter structure required for injection defense.

## Anti-Patterns

- **Lost Context**: Pruning the most relevant chunk due to poor keyword matching (mitigated by using semantic reranking).
- **Over-Compression**: Pruning too much text, leading to Answer Incompleteness failures.
