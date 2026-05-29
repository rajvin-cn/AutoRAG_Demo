# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v3.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v3.0 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

---

paths:

- autorag-server/app/routes/\*\*

---

# API Conventions

## 1. 14 Core REST Endpoints

| Method | Path                      | Purpose                          |
| ------ | ------------------------- | -------------------------------- |
| POST   | `/api/v1/configurator`    | 6-step wizard -> YAML            |
| POST   | `/api/v1/ingest`          | Upload + OCR + PII scan          |
| POST   | `/api/v1/pipelines`       | Create/Version pipeline          |
| POST   | `/api/v1/evaluate`        | Start 3-layer eval loop          |
| GET    | `/api/v1/score/{run_id}`  | Fetch results + failure taxonomy |
| POST   | `/api/v1/diagnose`        | Classify failure + remediation   |
| POST   | `/api/v1/improve`         | Generate variants (Haiku-speed)  |
| POST   | `/api/v1/approve`         | Submit Auto/HITL decision        |
| POST   | `/api/v1/deploy/{run_id}` | Blue/Green ECS Fargate deploy    |
| POST   | `/api/v1/rollback`        | Revert to prior ECS task ARN     |
| GET    | `/api/v1/query`           | Production RAG endpoint          |
| GET    | `/api/v1/experiments`     | List runs and score deltas       |
| GET    | `/api/v1/audit-log`       | Fetch immutable audit events     |
| GET    | `/api/v1/jobs/{job_id}`   | Poll LangGraph job status        |

## 2. Distributed Standards

- **Correlation**: `X-Trace-ID` mandatory for span propagation.
- **Failover**: API must handle provider failover (Gemini Flash 3.5 → KiMi K2.6 → Gemini 3.5).
- **Responses**: Always wrap in `{status, data, error, request_id}`.
