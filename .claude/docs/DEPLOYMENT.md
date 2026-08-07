# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

*File created by Mahesh Kumar, Project Lead.*

## 🚀 v4.0 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Status**: v4.0 SOT Aligned | **Updated**: 10-Jul-2026 (IST)

---

# Deployment Guide — AutoRAG v4.0

## Production Target

**AWS ECS Fargate** (Serverless Container Execution).

## Infrastructure Stack

- **Registry**: AWS ECR (Immutable SHA tags).
- **Compute**: ECS Service (2+ tasks for API). A separate "Worker" ECS task is
  an architecturally-planned target (see the FastAPI+LangGraph-Workers split
  in CLAUDE.md's architecture diagram) but is NOT yet implemented — today
  LangGraph nodes run in-process inside the API service via FastAPI
  BackgroundTasks (confirmed 16-Jul-2026; see `.github/workflows/deploy.yml.disabled`).
- **Database**: Supabase PostgreSQL (managed, production tier).
- **Cache / Queue**: Redis (ElastiCache in production or self-hosted in dev) — cache/rate-limiting only today, **not** a task queue; a real queue role is reserved for the future separate worker service above.
- **Storage**: Supabase Storage (for chunks and docs).

## CI/CD Pipeline (8 Stages)

> **Live status note (added 03-Aug-2026)**: only Stages 1-4 currently run automatically on every
> push (`lint.yml`, `test.yml`, `security.yml`, `docker-build.yml`). Stages 5-8 are defined in
> `.github/workflows/deploy.yml.disabled` — intentionally inert (16-Jul-2026), pending the ECS
> worker-image and CodeDeploy AppSpec fixes noted in that file's own header. See
> `specs/deployment.md`'s equivalent note.

All code must pass through:

1.  **Lint**: `ruff` check.
2.  **Unit**: `pytest` (80%+ coverage).
3.  **Integ**: Real container boundaries.
4.  **Build**: Docker push to ECR.
5.  **Stage**: Deploy to ECS Staging cluster.
6.  **Smoke**: 11-doc golden set validation.
7.  **Manual**: Release manager approval.
8.  **Prod**: Blue/Green traffic switch.

## Rollback Policy

Auto-rollback triggers in first 10 minutes if:

- `error_rate > 1%`
- `p95 latency > 3s`
- `Unified Score drop > 0.10`

## Runbook

- **Deploy**: `POST /api/v1/deploy/{run_id}`
- **Rollback**: `POST /api/v1/deploy/rollback`
- **Health**: `GET /api/v1/health`

