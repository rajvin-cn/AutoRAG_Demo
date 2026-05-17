# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# 🛡️ AutoRAG Architect - Development Specification

This document is the **authoritative build-and-deploy specification** for **AutoRAG Architect** when using AI Coding Assistants for autonomous development.

---

## Project Overview

**AutoRAG Architect** is a closed-loop autonomous platform that builds, evaluates, observes, diagnoses, improves, and deploys Retrieval-Augmented Generation (RAG) pipelines with minimal manual intervention.

- **Backend**: FastAPI + LangGraph (Python 3.11, Celery, Redis)
- **Frontend**: Next.js 14 + TypeScript (Dashboard & Configurator)
- **VS Code Extension**: Custom productivity extension for developer alignment
- **Cloud**: Amazon Web Services (AWS) - ECS Fargate, ECR, RDS, ALB, S3
- **Databases**: Qdrant (Vector Database) + PostgreSQL (Operational System of Record)
- **AI**: Anthropic Claude API, OpenAI API (text-embedding-3-large)

---

## Quick Start

```bash
# Onboard environment & install dependencies
pnpm install
pre-commit install

# Bootstrap infrastructure (Docker Postgres + Redis)
docker compose up -d

# Start full monorepo development
pnpm dev
```

---

## Detailed Specifications

Refer to the modular specification files in the `.claude/specs/` directory:

- **[Technology Stack Specification](.claude/specs/stack.md)**
- **[AWS Infrastructure Architecture](.claude/specs/aws-infrastructure.md)**
- **[Database Schema & Models](.claude/specs/database.md)**
- **[API Design Specification](.claude/specs/api-design.md)**
- **[Third-Party Integrations](.claude/specs/integrations.md)**
- **[Deployment & Operations Guide](.claude/specs/deployment.md)**
- **[Frontend Application (Next.js)](.claude/specs/frontend.md)**

## Development Workflow Prompts

Use these prompts during development for consistent AI-assisted workflows:

- **[Code Review](.claude/prompts/review-code.md)** — Run before every PR merge; enforces v2.4 safety gates
- **[Refactor Guide](.claude/prompts/refactor-messy-code.md)** — Behavior-preserving cleanup; preserves AutoRAG safety invariants
- **[Debug Guide](.claude/prompts/debug-any-bug.md)** — Systematic bug fixing with AutoRAG-specific hints
- **[Frontend Design Guide](.claude/prompts/frontend-design-guide.md)** — UI/UX standards, colour system, component patterns

---

## AUTONOMOUS DEVELOPMENT INSTRUCTIONS

When implementing or modifying this codebase, agents must strictly follow these rules:

1. **Deploy Eligibility Gate (CRITICAL)**: Any changes affecting retrieval or evaluation quality must achieve a **Unified Score >= 0.85** before they are deployment-eligible.
2. **Stateless Agent Execution**: Every agent in the **9-agent LangGraph loop** (Ingestion, Rewriter, Builder, Compressor, Evaluator, Observer, Diagnoser, Improver, Deployer) must be stateless at node level.
3. **Database Isolation**: Never mutate vector collections directly in production. Mix embedding dimensions across collections is forbidden (`autorag_{pipeline_id}_{version}`).
4. **Security Integrity**: Never log raw API credentials, LLM prompt templates containing secrets, or customer PII.
5. **Universal Quality Gate**: Verify all code formats locally using pre-commit hooks (`ruff` + `prettier`) and run standard tests before pushing.

---

## REFERENCES

- **[7-Week Phased Roadmap](.claude/PLAN.md)** — Weeks 1-7 roadmap timelines and the 29-person specialist matrix.
- **[Architectural Decision Records](.claude/MEMORY.md)** — Standard ADRs 01-12 covering LangGraph, AWS ECS, and the Unified Score formulas.
- **Internal Reference Documents**: `AutoRAG_PRD_v2_4.docx` (product behavior) and `AutoRAG_Architecture_v1_1.docx` (system implementation).
