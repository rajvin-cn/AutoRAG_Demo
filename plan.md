# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️
## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---
# AutoRAG Engineering Provenance
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)
---

# AutoRAG — 7-Week Project Plan (v2.4)

**Project Start Date: 18-May-2026**

## Phase 1 — Foundation & Environment (Week 1: 18-May to 24-May)
*Goal: 9 agents working as plain Python functions; /query end-to-end.*
- **Backend Lead**: FastAPI skeleton + 14 REST endpoints.
- **Agent Lead**: Build 9 agent skeletons (including Query Rewriter + Context Compressor).
- **Infra Engineer**: Supabase RLS + AWS ECR setup.
- **Exit Gate**: `/health -> 200` on all 9 agent nodes and API.

## Phase 2 — RAG Runtime & Evaluation (Weeks 2-3: 25-May to 07-Jun)
*Goal: Advanced chunking live; 3-layer evaluation stack active.*
- **Agent Lead**: Semantic + Hierarchical + Late Chunking.
- **Agent Engineer**: RAGAS integration + Adversarial Q&A set.
- **Web Lead**: Dashboard v1 (Score Card + Failure Detail).
- **Exit Gate**: `/evaluate` returns Unified Score + RAGAS + Adversarial pass.

## Phase 3 — LangGraph Orchestration (Week 4: 08-Jun to 14-Jun)
*Goal: Migrate Celery task chains to LangGraph state machine.*
- **Agent Lead**: Define graph nodes and conditional edges.
- **Infra Engineer**: LangGraph checkpoint store in PostgreSQL.
- **Exit Gate**: Full quality loop running in LangGraph with streaming.

## Phase 4 — Optimization & Configurator (Week 5: 15-Jun to 21-Jun)
*Goal: Diagnoser + Improver + 5-Question Configurator.*
- **Agent Lead**: 5-type failure classification logic.
- **Web Lead**: Pipeline Configurator wizard.
- **Exit Gate**: System auto-improves score on golden dataset.

## Phase 5 — Hardening & Launch (Weeks 6-7: 22-Jun to 05-Jul)
*Goal: 80% coverage; 150 ratings calibration; ECS Production.*
- **QA Engineer**: Golden dataset calibration (11 docs).
- **Infra Engineer**: Blue/Green deployment on ECS Fargate.
- **Exit Gate**: AutoRAG v1.0.0 live on ECS production.

---

## 2. Team Capability Matrix (29 People / 10 Teams)

### Team 1: Core AI Architecture & AWS Deployment
- **Lead**: Ashish Singh
- **Members**: Bhavesh Patel, Manju Yadav
- **Focus**: AWS ECS Fargate Infrastructure & CI/CD Gates.

### Team 2: GenAI Engineering & Design Standards
- **Lead**: Mandar Aarondekar
- **Members**: Mrityunjay, Raj K
- **Focus**: Design Patterns & RAGAS Evaluation Stack.

### Team 3: Advanced RAG & AI Agents
- **Lead**: Rajesh S
- **Members**: Dorababu, Vishal Prasad
- **Focus**: Query Rewriter & 4-Stage Retrieval Stack.

### Team 4: LangGraph & Agentic AI
- **Lead**: Dandothkar Manik Prabhu
- **Members**: Abhinit Binod, Shripad Kumar
- **Focus**: **LangGraph State Machine Orchestration**.

### Team 5: RAG Engineering & AI Agents
- **Lead**: Vikash Kumar
- **Members**: Mandeep Sharma, Ranjith Kumar V, Santosh Kumar Biswal
- **Focus**: Ingestion Agent & Hierarchical Chunking.

### Team 6: Vector Database & Agentic AI
- **Lead**: Sohail Sheikh
- **Members**: Kaushlendra Kumar Gupta, Mukesh Kumar
- **Focus**: Qdrant Optimization & Vector Indexing.

### Team 7: Document Processing & RAG Pipeline
- **Lead**: Santosh V
- **Members**: Vansh, Selva Jeyaseelan
- **Focus**: Document Parsing (Unstructured/Docling) & PII Masking.

### Team 8: AI Agents & Qdrant Integration
- **Lead**: Gopinadh Bapatla
- **Members**: Rajnish Maurya, Vanishree
- **Focus**: Context Compressor Agent & Grounding.

### Team 9: Full Stack + AI Integration
- **Lead**: Saurabh Kumar
- **Members**: Ganesh Sahu, Vishal
- **Focus**: Next.js Dashboard & Configurator Wizard.

### Team 10: Core Platform Coordination
- **Lead**: Mahesh Kumar
- **Members**: Bhavesh, Ramgopal Gupta
- **Focus**: Deployment Gates & Audit Log Integrity.

---

## 3. The 9-Agent Ownership Summary
| Agent | Primary Team Owner | Secondary Support |
|---|---|---|
| **Configurator** | Team 9 | Team 10 |
| **Ingestion** | Team 7 | Team 5 |
| **Query Rewriter** | Team 3 | Team 4 |
| **Builder** | Team 5 | Team 6 |
| **Compressor** | Team 8 | Team 3 |
| **Evaluator** | Team 2 | Team 10 |
| **Observer** | Team 10 | Team 1 |
| **Diagnoser** | Team 4 | Team 2 |
| **Improver** | Team 4 | Team 3 |
| **Deployer** | Team 1 | Team 10 |

*Full capability matrix in [.claude/skills.md](.claude/skills.md)*

