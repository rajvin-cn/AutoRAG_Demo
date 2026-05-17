# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# Product Requirements Document — AutoRAG v2.4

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

- **Pipeline Configurator**: 5-question wizard.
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

## Milestones (7-Week Plan)

| Week | Focus        | Target                  |
| ---- | ------------ | ----------------------- |
| W1   | Foundation   | /health -> 200          |
| W2-3 | RAG Runtime  | 3-layer eval live       |
| W4   | LangGraph    | State machine migration |
| W5   | Optimization | Auto-improvement loop   |
| W6-7 | Hardening    | ECS Production Launch   |
