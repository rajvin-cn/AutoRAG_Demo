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

- Dockerfile
- docker-compose.yml
- .github/workflows/\*\*
- scripts/\*\*

---

# Operations and CI/CD

## 1. CI/CD Gate Chain (8 Stages)

Every commit must pass all stages before ECS production deployment:

1.  **Lint**: `ruff` + `mypy` zero errors.
2.  **Unit Tests**: ≥ 80% coverage; LangGraph nodes included.
3.  **Integration**: Real Supabase Vector (pgvector) + Supabase PostgreSQL + LangGraph.
4.  **Build + ECR**: Multi-image build with immutable SHA tags.
5.  **ECS Staging**: Automated rolling update to staging cluster.
6.  **Smoke Test**: Score check on staging; query validation.
7.  **Manual Gate**: Named human reviewer approval in GitHub.
8.  **ECS Production**: Blue/Green deploy; 10-min standby for blue.

## 2. Deployment Topology (Phase 1)

- **Target**: AWS ECR + ECS Fargate.
- **Auto-Rollback**: Trigger if `error_rate > 1%` or `p95 > 3s` in first 10 mins.
- **Isolation**: Separate Supabase Vector table per pipeline version (`autorag_{pipeline_id}_{version}`).

## 3. Observability Stack

- **Logs**: AWS CloudWatch (native ECS logs).
- **Metrics**: Prometheus (scrapes FastAPI + LangGraph workers) → Grafana dashboards.
- **Tracing**: Structured `X-Trace-ID` propagation through all agent nodes.
- **Errors**: Sentry (mandatory — frontend + backend, with PII scrubber in `before_send`).
- **API Testing**: Postman collections per domain (`configurator`, `pipeline`, `evaluation`, `deployment`).
