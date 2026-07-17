<a name="top"></a>

# AutoRAG MVP Validation Guide

**Version**: v2.0 | **Status**: Active | **Updated**: 17-Jul-2026 (IST)
**Audience**: Any individual team member testing the platform.
**Report Issues To**: Mahesh (Team Lead)

> Deep 10-layer technical QA reference (ruff/mypy/Playwright/Prometheus/MLflow): [`END_TO_END_TEST_CHECKLIST.md`](./END_TO_END_TEST_CHECKLIST.md) — also holds the running record of results to date.

---

## 1. Setup

1. Get on the right branch and pull latest before every testing session — do this every time, not just once:
   ```bash
   git checkout development
   git pull origin development
   ```
   If you already have local changes, `git status` first — don't pull over uncommitted work.
2. Get a real, filled-in `.env` from your lead — **no template exists, don't invent one**. Copy it to repo root, `autorag-server/.env`, and `autorag-client/.env`.
3. `make setup` (installs everything — `uv sync --all-groups` + `npm install`).

## 2. Launch Modes — Pick One

All three modes run the same backend/frontend code — they only differ in where Postgres/Redis live. Use **Mode A** unless you have a specific reason not to; it's what this session's validation actually ran against.

### Mode A — Cloud (recommended, matches every real `.env`)

No local Postgres at all — backend talks to Supabase Cloud directly. You still need Redis locally.

```bash
# Terminal 1 — Redis only
docker compose up -d
# Windows without Docker: install Memurai instead (https://www.memurai.com/) — it runs
# as a background service automatically, no command needed.

# Terminal 2 — Backend
cd autorag-server && uv run uvicorn app.main:app --reload --port 8000
# verify: curl http://localhost:8000/health

# Terminal 3 — Frontend
cd autorag-client && npm run dev
# open http://localhost:3000
```

### Mode B — Local Postgres mirror (opt-in, for offline/disposable DB testing)

Adds a local, throwaway Postgres alongside Redis — useful if you want to test destructive DB operations without touching the shared Supabase dev project.

```bash
# Terminal 1 — Redis + local Postgres
docker compose -f docker-compose.yml -f docker-compose.local.yml up -d
# then point DATABASE_URL in your .env at the local Postgres connection string
# (see docker-compose.local.yml for the exact host/port/credentials)
```
Then continue with Terminal 2/3 exactly as in Mode A.

### Mode C — No Docker at all (Windows-friendly, what this session used)

Same as Mode A, but skip Terminal 1's `docker compose up -d` entirely and use Memurai for Redis instead. Nothing else changes.

**Known gotchas** (all modes): `alembic upgrade head` failing with `ModuleNotFoundError: No module named 'app'` → run `PYTHONPATH=$(pwd) uv run alembic upgrade head`. If the backend seems stale after a code change, `--reload` may have silently missed it — restart the process rather than trust it blindly.

---

## 3. Run Through, In Order

**Code quality** — `cd autorag-server && uv run ruff check app && uv run mypy app && uv run pytest`, then `cd autorag-client && npm run typecheck && npm run lint && npm test`. All should be clean.

**Golden path** (do this first):
1. `/configurator` → create a pipeline (semantic chunking).
2. `/documents?pipeline_id=<id>` → upload `testing/attention-is-all-you-need.pdf`.
3. Wait for **indexed** status on Documents/Knowledge Base.
4. `/retrieve` → ask `How does multi-head attention work in the Transformer?` → expect 5 chunks, real page numbers, a `Recall@5` value.
5. `/evaluation` → run an evaluation on the same question → expect a real `unified_score` (≈0.83 is normal, lands in the "needs approval" band, not an error) and `faithfulness` near 1.0.
6. **Run a second evaluation immediately after, same pipeline** → must complete cleanly, no stuck spinner (this used to hang forever — now fixed).

**Every page, click through**: Dashboard, Configurator, Documents, Retrieval, Evaluation, Observer, Diagnose, Improve, Deploy, Audit, Settings, Health. Check DevTools console on each — no errors, no broken UI, no infinite loading.

**Pipeline CRUD**: create, edit, save draft, delete.

**Uploads**: try PDF, DOCX, TXT — each should update status, chunk_count, and metadata correctly.

**Processing chain**: parsing → PII masking → chunking → embeddings → vector insertion — all should complete for a normal-sized document.

**Retrieval internals**: dense search, BM25, fusion, reranking, context compression should all visibly contribute (check the Retrieval Explorer's stage breakdown).

**Generation**: answer should cite real pages and never fabricate — test one answerable and one unanswerable question.

**Agents**: Observer, Diagnoser, Improver, Deployment, Rollback — click through each; note anything that 404s or errors.

**Database** (if you have DB access): confirm documents/chunks/embeddings/evaluation_runs/audit_log/agent_metrics all reflect what you just did.

**APIs**: `ingest`, `query`, `evaluate`, `observe`, `diagnose`, `improve`, `deploy` should all return 200 or a clean validation error, never a raw 500.

**Error handling**: try an invalid file type, a bad/missing API key, killing the network mid-upload, an invalid input — each should fail with a clear message, not a crash.

**Full loop**: Login → Create Pipeline → Upload → Parse → PII → Chunk → Embed → Vector Store → Query → Retrieve → Generate → Evaluate → Observer → Diagnoser → Improver → Deploy → Audit Log.

---

## 4. Do NOT Test Yet (known, external — don't report as a bug)

- **Large documents (100+ pages)** — Google's free-tier embedding quota exhausts fast; will fail with a `429`. Stick to the 11-page attention paper.
- **Deploy/Rollback** — genuinely unverified territory, test it but treat findings as new information, not a regression.
- **Grafana/MLflow** — not running locally by default; no data expected there.
- **Retrieval latency of ~10-13s** — known, already tracked. Only report if it's dramatically worse (30s+, timeouts).

---

## 5. Reporting a Bug

Every report needs: module, exact steps to reproduce, expected result, actual result, error message, screenshot/log, severity (Critical/High/Medium/Low), and whether you can reproduce it (Yes/No). **No evidence, no report** — "it's broken" alone won't be actioned.

Send to **Mahesh**. Rough notes/screenshots can also go in `testing/results/` (gitignored, safe for scratch work).

---

## Results To Date (17-Jul-2026 session)

A full validation pass already ran against this session's fixes — real evidence, not assumptions:

| Area | Result |
|---|---|
| Ruff / MyPy / Backend unit tests | Clean / Clean / **435/435 pass** |
| Frontend typecheck / lint / tests | Clean / Clean / **192/192 pass** |
| Document status/chunk_count bug | Fixed, DB-verified |
| Hybrid retrieval fusion truncation bug | Fixed (`fused_top_k` 10→20) |
| Embedding 429 retry bug | Fixed, unit-tested |
| Upload race + duplicate key bug | Fixed, typecheck clean |
| Deprecated Gemini model (404) | Fixed → `gemini-flash-latest`, live-verified |
| Evaluation thread-safety + `pending_approval` DB constraint bug | Fixed (migration `0014`) — 2 evaluations back-to-back on the same pipeline both complete cleanly |
| Golden-path ingestion → retrieval → generation | Real data, real citations, no hallucination |
| Adversarial benchmark (10 real questions, live LLM calls) | **10/10 refused, pass_rate 1.0** |
| Prompt injection (2 variants) | Both blocked |
| UI validation (console errors, all pages) | **Not done — needs a human browser pass** |

Full raw evidence: `testing/results/MANUAL_TEST_LOG_17JUL2026.md` (gitignored). Running record of all results to date, including this session's: [`END_TO_END_TEST_CHECKLIST.md`](./END_TO_END_TEST_CHECKLIST.md).

[↑ Back to top](#top)
