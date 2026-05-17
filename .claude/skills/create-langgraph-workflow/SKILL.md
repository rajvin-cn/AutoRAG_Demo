# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Create LangGraph Workflow Skill

## Purpose

Create a production-ready, stateful LangGraph orchestrator for the AutoRAG 9-agent loop.

## Requirements

- **Stateful**: Use a typed `State` object defined in Pydantic.
- **Persistent**: Mandatory `PostgresSaver` for checkpointing between nodes.
- **Async**: Nodes must be `async def` to handle I/O-heavy LLM and Vector calls.
- **Observable**: Mandatory entry/exit logging for each node with `X-Trace-ID`.
- **Fault-Tolerant**: Built-in retry policies for transient provider failures.

## Required Components

1. `State` definition (schema-stripped for PII).
2. `Nodes` (the 9 AutoRAG agents).
3. `Edges` (conditional logic based on Unified Score thresholds).
4. `Checkpointer` (PostgreSQL/Redis integration).

## Anti-Patterns

- **Global Mutable State**: Never share state outside the LangGraph state object.
- **Sync Blocks**: Blocking the event loop with synchronous LLM calls.
- **Implicit Edges**: Hard-coding next-steps inside agents instead of using Graph logic.
