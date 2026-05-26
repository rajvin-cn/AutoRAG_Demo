# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

---

name: autorag-architect-dev
description: Build, extend, and operate AutoRAG Architect (closed-loop self-improving RAG platform on AWS) per CLAUDE.md and PRD v3.0.

---

# AutoRAG Architect — Agent Skill

Use this skill when working in **this repository** on **AutoRAG Architect**: backend (FastAPI, LangGraph), web frontend (Next.js), VS Code productivity extension, cloud infra (Terraform/AWS), integrations (SendGrid, Twilio, MLflow, Custom PII Functions), or documentation that affects implementation.

## Canonical Sources (Read Order)

1. **`CLAUDE.md`** — Build, deploy, AWS Fargate services, integrations, API shapes, security, quality gates. **Prefer this over improvisation.**
2. **`AutoRAG_PRD_v2_4.docx`** — Product scope, 9 agents loop, Unified Score formulas, 29-person roster.
3. **`MEMORY.md`** — Stable architectural decisions, ADRs 01-12 (avoid re-debating).
4. **`PLAN.md`** / **`PLAN_PHASE.md`** — High-level timelines, weekly checklists, and sprint exit gates.

## When this Skill Applies

- Implementing or changing **agentic loops** (Ingestion, Rewriter, Builder, Compressor, Evaluator, Observer, Diagnoser, Improver, Deployer) or **orchestration**.
- Adding **API routes**, **migrations**, **DB schemas**, **Redis task queues**, or **ECS Fargate** container environments.
- Integrating **Supabase Vector** (pgvector) indexing, **Custom PII Detection & Masking Functions** PII scans, **Cohere Rerank**, **MLflow** logs, **SendGrid**, or **Twilio WhatsApp**.
- Building **Next.js 14 Dashboard** or **VS Code Extension** screens that talk to the API gateway or stream live workflows.
- Writing **Terraform**, pre-commit hooks, runbooks, or OpenAPI specifications tied to the above.

## Operating Principles

1. **Vertical Slices** — For a feature: API contract + DB migration + isolated vector collection configuration + Next.js UI integration + tests + docs. Avoid stubs.
2. **Deploy Eligibility Gates (CRITICAL)** — Any change affecting retrieval or evaluation quality must pass the strict weight-based **Unified Score $\ge 0.85$** deployment barrier.
3. ****AWS-first** � ECS Fargate, ECR, ALB, WAF, Secrets Manager, VPC; Supabase for data (DB + Vector + Storage) unless `CLAUDE.md` explicitly allows an exception.
4. **Agent State Isolation** — LangGraph nodes must be stateless. All transitions must route via typed Graph States. Supabase Vector table naming: `autorag_{pipeline_id}_{version}`.
5. **Security & Masking** — All raw ingestion documents must mask SSN, credit cards, and API secrets using **Custom PII Detection & Masking Functions** before indexing.
6. **Observability** � Every agent must emit latency, status, retries, cost, and provider telemetry to Prometheus metrics + structured logs.

## Implementation Checklists

### New REST endpoint

- [ ] OpenAPI / FastAPI Pydantic models updated
- [ ] Auth scope + CORS configuration verified
- [ ] Integration test (httpx AsyncClient) + unit tests completed
- [ ] Unified Score effect considered

### New LangGraph node

- [ ] State transition schema updated in Pydantic Graph State model
- [ ] Checkpoint strategy mapped in PostgreSQL-backed graph store
- [ ] Explicit retry transition edge modeled (no implicit internal node loops)
- [ ] MLflow logging parameters verified

### New Vector configuration

- [ ] Collection format validated: `autorag_{pipeline_id}_{version}`
- [ ] Embedding dimension matches indexing parameters (gemini-embedding-2)
- [ ] Cohere reranker top-K fallbacks mapped

### Infra change

- [ ] Terraform plan reviewed for least-privilege IAM
- [ ] Secrets only in AWS Secrets Manager (no hardcoded credentials)
- [ ] Runbook updated if Blue-Green ALB routing rules change

---

## 👥 Roster & Capability Matrix (29 People / 10 Teams)

### Project Leadership

- **Project Leads**: Mahesh Kumar (Product Coordination), Bhavesh Patel (Multi-Agent Architecture)
- **Project Mentor**: Vikas Kumar (Senior Guidance)
- **Project Guide**: Sudhanshu Kumar, Euron Consulting

### Technical Ownership by Team

- **Team 1: Core AWS & Compute**: Ashish Singh (Lead), Bhavesh Patel, Manju Yadav (ECS Fargate, ECR, CI/CD).
- **Team 2: Evaluation & Design**: Mandar Aarondekar (Lead), Mrityunjay, Raj K (RAGAS, prompt engineering).
- **Team 3: Advanced Retrieval**: Rajesh S (Lead), Dorababu, Vishal Prasad (Query rewriter, hybrid search).
- **Team 4: LangGraph State Machine**: Dandothkar Manik Prabhu (Lead), Abhinit Binod, Shripad Kumar (LangGraph).
- **Team 5: Ingestion & Storage**: Vikash Kumar (Lead), Mandeep Sharma, Ranjith V, Santosh Biswal (Builder agent, S3).
- **Team 6: Supabase Vector Optimization**: Sohail Sheikh (Lead), Kaushlendra Gupta, Mukesh Kumar (Vector indices).
- **Team 7: Document Processing**: Santosh V (Lead), Vansh, Selva Jeyaseelan (Docling parsing, Custom PII).
- **Team 8: Context Compression**: Gopinadh Bapatla (Lead), Rajnish Maurya, Vanishree (Compressor agent).
- **Team 9: Dashboard UI**: Saurabh Kumar (Lead), Ganesh Sahu, Vishal (Next.js 14 configurator app).
- **Team 10: Scrum Coordination**: Mahesh Kumar (Lead), Bhavesh, Ramgopal Gupta (Audit logs, Scrum tracking).

---

## Handoff Line for Other Agents

If another agent continues work: summarize **files touched**, **migrations required**, **feature flags**, **env vars / secrets**, and **how to verify** (commands from `CLAUDE.md`).
