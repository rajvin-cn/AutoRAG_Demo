# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create Query Rewriter Skill

## Purpose

Build the Query Rewriter node to optimize user queries before they hit the embedding stage.

## Requirements

- **Multi-Form**: Generate 3 forms of the query: (1) Literal, (2) Semantic Intent, (3) Keyword-heavy.
- **Latency**: Must execute in `< 50ms` using Gemini Flash 3.5.
- **Context Awareness**: Use the last 2 turns of conversation history if available.

## Anti-Patterns

- **Over-Writing**: Changing the core meaning of a user's specific query.
- **Using Sonnet**: Using expensive models for simple rewriting (violates Cost SLO).
