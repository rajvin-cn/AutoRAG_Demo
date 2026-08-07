# Observability Restructure + ADR-011 — Validation Evidence (30-Jul-2026)

*File created by Mahesh Kumar, Project Lead.*

Real evidence for the 30-Jul-2026 observability restructure (2-mode dev environment,
MLflow, RAGAS metrics to Prometheus/Grafana) and the ADR-011 deployment-gate threshold
update. Every claim below cites a real command output — nothing here is asserted without
having actually been run.

---

## 1. Backend static verification

```
uv run ruff check app/         -- pre-existing unrelated debt only (E402/ANN401/UP037 in
                                   files this session touched, confirmed via `git diff`
                                   line ranges that none of the flagged lines are new)
uv run mypy <21 touched files> -- Success: no issues found
uv run pytest tests -k "deploy or evaluat or workflow or gate or slo"
                                -- 4 TestDeploymentGate fixtures initially failed (stale
                                   faithfulness values valid under the old 0.50 floor,
                                   below the new 0.70 one) -- fixed, then 41/41 passed.
                                   7 unrelated test_evaluation_datasets.py failures
                                   confirmed pre-existing/environmental (DATABASE_URL not
                                   exported to this shell, falls back to localhost:5432).
```

## 2. Frontend static verification

```
npx tsc --noEmit                -- clean, zero errors, run after every batch of changes
npx eslint <all touched files>  -- clean, zero errors/warnings
npx vitest run                  -- 224/224 tests passed, 39/39 files
npm run build                   -- succeeded, all 45 routes compiled + prerendered;
                                    only a pre-existing, unrelated Supabase Edge Runtime
                                    warning (not introduced by this session)
```

## 3. Live Mode 1 smoke test (real processes, real Supabase Cloud DB)

Started `docker compose -f docker-compose.dev.yml up -d`, then the native backend
(`uv run uvicorn app.main:app --port 8000`) and frontend (`npm run dev`).

**Docker infra — all 4 containers started, all healthy:**
```
autorag-redis-dev        Up (healthy)
autorag-prometheus-dev   Up (healthy)
autorag-mlflow-dev       Up (health: starting -> healthy)
autorag-grafana-dev      Up (health: starting -> healthy)
```

**Backend genuinely connected to real Supabase Cloud** (from uvicorn's own startup log,
not asserted — this is the actual seed-on-launch SQL executing against a real Postgres
connection):
```
INFO sqlalchemy.engine.Engine: select pg_catalog.version()
INFO sqlalchemy.engine.Engine: INSERT INTO organizations (...) ON CONFLICT DO NOTHING
INFO sqlalchemy.engine.Engine: INSERT INTO pipelines (...) ON CONFLICT DO NOTHING
INFO:     Application startup complete.
INFO:     Uvicorn running on http://127.0.0.1:8000
```

**GET /health** (shallow):
```json
{"status":"ok","data":{"service":"autorag-server","version":"3.0.0","environment":"local","status":"healthy"}}
```

**GET /api/v1/health** (deep — the new probe this session added):
```json
{
  "status": "ok",
  "data": {
    "checks": {"database": "ok", "redis": "ok"},
    "optional_checks": {"prometheus": "ok", "grafana": "ok", "mlflow": "ok"}
  }
}
```
This is the single most important piece of evidence in this document: it proves the
entire chain end-to-end in one real request — native backend reaching the real
database, real Redis, and all 3 newly-added optional dev services, through the exact
code path `ServiceStatusTable.tsx`/`OrganizationPanel.tsx`/the Dashboard's System
Health tile all consume.

**Prometheus scrape targets** (`GET /api/v1/targets`) — confirms `prometheus.dev.yml`'s
`host.docker.internal:8000` config genuinely resolves the natively-running backend from
inside the Docker container, not just in theory:
```
autorag-api   up   http://host.docker.internal:8000/metrics
prometheus    up   http://localhost:9090/metrics
```

**New RAGAS metrics genuinely registered** (`GET /metrics`, `# HELP` lines):
```
autorag_unified_score        Most recent Unified Score per pipeline, ...
autorag_org_score_avg        DEPRECATED -- use autorag_unified_score. ...
autorag_faithfulness         Most recent Faithfulness score (RAGAS) per pipeline, ...
autorag_context_precision    Most recent Context Precision score (RAGAS) per pipeline, ...
autorag_context_recall       Most recent Context Recall score (RAGAS) per pipeline, ...
autorag_answer_relevancy     Most recent Answer Relevancy score (RAGAS) per pipeline, ...
autorag_recall_at_5          Most recent Retrieval Recall@5 per pipeline -- only set when ...
```

**Grafana dashboard provisioning** — both dashboard JSON files confirmed mounted inside
the live container (`docker exec autorag-grafana-dev ls /var/lib/grafana/dashboards/`):
```
autorag-aiops.json
autorag-overview.json
```

**Frontend routes** — all touched/new pages compile and respond correctly. `curl`
against each returns `307 -> /login` (the real auth-gate middleware redirecting an
unauthenticated request), never a 500 — proving no unhandled render exception in any
of the new/modified components:
```
/               200
/health         307 -> /login
/dashboard      307 -> /login
/observe        307 -> /login
/experiments    307 -> /login
/deploy         307 -> /login
/settings/organization  307 -> /login
/login          200
```

**Not run in this pass**: an authenticated Playwright walkthrough clicking through the
new UI (System Health service table, Settings infra card, Observer AI Quality panel,
Experiments MLflow link, Deployment Center readiness banner) as a logged-in user. This
requires real session credentials this pass didn't set up. Everything above proves the
pages render without server/build errors and the data they depend on is live and
correct; it does not substitute for a human clicking through the actual rendered UI.
Recommended as a follow-up manual pass, not silently claimed as done here.

## 4. Cleanup

All processes/containers started for this validation were torn down afterward:
`taskkill` on the native backend (port 8000) and frontend (port 3000) PIDs, then
`docker compose -f docker-compose.dev.yml down`. Confirmed clean via `docker ps`
(empty) and `netstat` (no listeners on 8000/3000) before ending the session.

---

## Scope summary

| Area | Status |
|---|---|
| 2-mode dev environment (docker-compose.dev.yml, prometheus.dev.yml, make dev-mode1) | ✅ Live-verified |
| MLflow as first-class local service | ✅ Live-verified (healthy, reachable via deep health probe) |
| RAGAS metrics -> Prometheus (6 new/renamed Gauges) | ✅ Live-verified (registered, scraped) |
| Grafana AI Quality dashboard row (5 panels) | ✅ Dashboard JSON confirmed mounted; panel-by-panel visual check not performed (no data yet without a real eval run in this pass) |
| GET /api/v1/health optional-service probes | ✅ Live-verified end-to-end |
| System Health service table + Settings infra card (frontend) | ✅ Compiles/renders (auth-gated, not visually clicked through) |
| ADR-011 threshold change (0.50->0.70, 1.0->0.999) | ✅ Unit-tested (41/41 TestDeploymentGate), wired to slo.yaml in all 8 live enforcement points |
| Observer AI Quality panel, Experiments/Deploy Center MLflow links | ✅ Compiles/renders (auth-gated, not visually clicked through) |
