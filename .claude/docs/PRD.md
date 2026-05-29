# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 29-May-2026 (IST)

---

# Product Requirements Document — AutoRAG v3.0

## Product Name

AutoRAG (Self-Improving RAG Platform)

## Problem

RAG systems suffer from manual, iterative tuning across 5 independent technical layers with no systematic feedback. Production degradation has no automated detection or safe rollback.

## Core Users

- **Neha (ML Engineer)**: Needs objective quality metrics and failure classification.
- **Priya (Enterprise Lead)**: Needs audit trails and guaranteed rollbacks.
- **Rohan (Data Scientist)**: Needs experiment tracking with MLflow.
- **Siddharth (Indie Dev)**: Needs a working endpoint fast without K8s.

## Core Modules

- **Pipeline Configurator**: 6-step wizard.
- **9-Agent LangGraph Loop**: Autonomous building and improvement.
- **3-Layer Evaluation**: Unified Score + RAGAS + Adversarial.
- **ECS Fargate Infrastructure**: Serverless production deployment.
- **Audit Log**: Immutable INSERT-ONLY event tracking.

## Success Criteria (KPIs)

- **Unified Score**: ≥ 0.80.
- **Faithfulness**: ≥ 0.80.
- **Adversarial Pass**: 100%.
- **Build Time**: < 5 minutes for 1,000 docs.
- **Query p95**: < 3 seconds.

## Execution Phases

| Phase   | Focus                          | Target Outcome                                  |
| ------- | ------------------------------ | ----------------------------------------------- |
| Pre-A   | Governance Stabilization       | v3.0 spec frozen + rules codified              |
| Pre-B   | Infrastructure Setup           | Supabase + ECS + Redis + GitHub Actions CI      |
| Pre-C   | Core API + LangGraph Skeleton  | 14 endpoints + 9-agent graph structure          |
| Pre-D   | RAG Pipeline Integration       | Ingestion → Retrieval → Evaluation flow         |
| Pre-E   | Observer + Diagnoser + Improver| Auto-improvement loop operational               |
| Build-A | Evaluator Gate Implementation  | Unified Score >= 0.85 deployment eligibility    |
| Build-B | Frontend Dashboard             | Configurator wizard + pipeline monitoring       |
| Build-C | Production Hardening           | Security scanning + blue/green deploy + SLOs    |

