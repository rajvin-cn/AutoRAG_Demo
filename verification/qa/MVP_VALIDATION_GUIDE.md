# 📘 AutoRAG MVP Validation Guide v1.0

**Audience**: Any team member — no engineering background required.
**Time needed**: 1–2 hours, done in one sitting.
**Goal**: Confirm the platform actually works end to end, and write down what you found.

> **Not a technical document.** This is a walkthrough you follow with your eyes and your mouse.
> If you hit something that needs real engineering detail (SQL, API payloads, Prometheus metric
> names), that lives in `verification/qa/MVP_VALIDATION_TASK.md` — this guide links out to it
> only where needed, never assumes you've read it.

---

## Table of Contents

1. [Prerequisites](#chapter-1--prerequisites-5-min)
2. [Launch the Application](#chapter-2--launch-the-application-5-min)
3. [Reset the Environment](#chapter-3--reset-the-environment)
4. [Test Data](#chapter-4--test-data)
5. [Manual Validation — 14 Tests](#chapter-5--manual-validation)
6. [Expected Results, Quick Reference](#chapter-6--expected-results-quick-reference)
7. [Types of Evaluation, Explained](#chapter-7--types-of-evaluation-explained)
8. [Pass/Fail Checklist](#chapter-8--passfail-checklist)

---

## Chapter 1 — Prerequisites (5 min)

**Software you need installed:**

| Tool | Why |
|---|---|
| Docker Desktop | Runs Redis (always) and, if you use Mode 2, the whole backend |
| Python 3.11 + [`uv`](https://docs.astral.sh/uv/) | Runs the backend |
| Node.js 18+ | Runs the frontend |

**Get your environment file (`.env`):**

- **Easiest**: ask your lead for the real, pre-filled `.env` file. Drop it in the repo root, then
  copy the same file into `autorag-server/.env` and `autorag-client/.env`.
- **Self-serve instead**: copy `.env.example` to `.env` and fill in your own free Supabase project
  + API keys — full steps in `MVP_VALIDATION_TASK.md`, Section 2, "Creating Your Own Test
  Environment" (~15 min, no lead needed).

**Two launch modes** — pick one (details in Chapter 2):

- **Mode 1 (recommended)** — you run the backend and frontend yourself in two terminals. Faster to
  restart, easier to see errors.
- **Mode 2** — one `docker compose up --build` command runs everything in containers. Closer to
  how it runs in production, slower to start.

**How to reset the environment** — covered fully in Chapter 3. In short: one command wipes your
test data back to empty before you start.

**Expected running services** (once launched):

| Service | URL |
|---|---|
| Backend API | http://localhost:8000 |
| Backend docs (Swagger) | http://localhost:8000/docs |
| Frontend | http://localhost:3000 |
| Prometheus | http://localhost:9090 |
| Grafana | http://localhost:3001 |
| MLflow | http://localhost:5000 |

**Health checks** — before you do anything else, confirm the backend is alive:

```bash
curl http://localhost:8000/health
```

You should get back something like:

```json
{"status":"ok","data":{"service":"autorag-server","version":"3.0.0","status":"healthy"}}
```

If `"status":"healthy"` isn't there, stop — fix the backend first (see Chapter 3's reset command,
or ask your lead).

[↑ Back to top](#table-of-contents)

---

## Chapter 2 — Launch the Application (5 min)

### Mode 1 — two terminals, run it yourself

**Terminal 1 — Backend:**
```bash
cd autorag-server
uv run uvicorn app.main:app --reload --port 8000
```

**Terminal 2 — Frontend:**
```bash
npm run dev --workspace=autorag-client
```

**Verify:**
- [ ] Backend docs load: http://localhost:8000/docs
- [ ] Frontend loads: http://localhost:3000
- [ ] Prometheus loads: http://localhost:9090
- [ ] Grafana loads: http://localhost:3001
- [ ] MLflow loads: http://localhost:5000

(Prometheus/Grafana/MLflow run via Docker even in Mode 1 — `docker compose up -d` starts those
three plus Redis, if they're not already running.)

### Mode 2 — one command, everything in containers

```bash
docker compose up --build
```

**Verify:** run `docker compose ps` — every service should show `Up` or `healthy`, none should
show `Exited` or `Restarting`.

[↑ Back to top](#table-of-contents)

---

## Chapter 3 — Reset the Environment

Before you start testing, get a clean slate. There's one script for this:
`scripts/project_reset.py`, run from `autorag-server/`.

### Reset only — the command you'll use every time

```bash
cd autorag-server
ENVIRONMENT=local uv run python ../scripts/project_reset.py reset --yes
```

**What it does:**
- Confirms backend/frontend are already healthy (reuses them — doesn't restart what's working)
- Wipes every runtime table (pipelines, documents, chunks, evaluations, experiments...)
- Cleans up storage files left over from deleted pipelines
- Leaves your audit log, users, and organizations alone
- **Stops there.** It does *not* create a pipeline or upload anything for you.

**Use this at the start of every testing session.** You want an empty environment so the 14 tests
in Chapter 5 are testing the real click-by-click journey, not a shortcut.

### Seed Demo — a different tool, for a different job

```bash
ENVIRONMENT=local uv run python ../scripts/project_reset.py seed-demo
```

**What it does:**
- Creates a demo pipeline for you
- Uploads the real Ardenmoor annual report (see Chapter 4)
- Runs ingestion automatically
- Runs one evaluation to create a baseline

**When to use it:** demos, presentations, or a quick smoke-test — never for MVP validation. If you
seed-demo and then "test" the pipeline it built, you're not testing the real create → upload →
evaluate journey a real user goes through. Reset only, then do the 14 tests yourself.

[↑ Back to top](#table-of-contents)

---

## Chapter 4 — Test Data

### Document: Ardenmoor Annual Report

**Why this document**: it's a real 113-page PDF, purpose-built for testing — every page footer
says "Fictional company — for software testing purposes only." No real company or person is
represented. Location: `verification/artifacts/Ardenmoor_Annual_Report_FY2025.pdf`.

| Fact | Value |
|---|---|
| Pages | 113 |
| Expected chunk count | Varies by chunking strategy — dozens to low hundreds; the exact number isn't fixed, what matters is that the document reaches **Indexed** status with a non-zero chunk count |
| Expected ingestion time | Roughly 30–90 seconds for a document this size on the default embedding provider |

### Golden Dataset: Ardenmoor Golden Dataset

A ready-made set of **30 real questions with known-correct answers**, built specifically against
the Ardenmoor PDF above. Location: `verification/golden_datasets/ardenmoor/`.

| Fact | Value |
|---|---|
| Total questions | 30 |
| Categories | 8 (Company Overview, Business Segments & Products, Financial Statements, Financial Ratios & KPIs, Governance & Leadership, Risk Management, Sustainability/ESG, Corporate Actions) |
| Difficulty split | 13 Easy / 13 Medium / 4 Hard |

**How to use it:**
1. **Import** — go to the Datasets page → Import/Export tab → import the file at
   `verification/golden_datasets/ardenmoor/generated/golden_dataset.json`.
2. **Publish** — a dataset version must be marked **Published** before it can be used in a batch
   run. Draft versions are rejected.
3. **Verify** — confirm all 30 questions show up in the dataset.
4. **Run** — use it in Test 7 (Chapter 5) as the input to a Batch Evaluation.

[↑ Back to top](#table-of-contents)

---

## Chapter 5 — Manual Validation

Go through these 14 tests in order — each one builds on the last (e.g., you need a pipeline from
Test 1 before you can upload a document in Test 2).

### Test 1 — Create Pipeline
Go to **Pipeline Studio** (Configurator) → give it a name → walk through the 6 steps → Launch.
**Expected**: ✅ Pipeline appears with status **Draft**.

### Test 2 — Upload Ardenmoor
Go to **Documents** for your new pipeline → upload
`verification/artifacts/Ardenmoor_Annual_Report_FY2025.pdf`.
**Expected**: ✅ Status becomes **Indexed** · ✅ Chunks created (non-zero count) · ✅ Embeddings generated.

### Test 3 — Knowledge Base
Open **Knowledge Base** for this pipeline.
**Verify**: the document appears · its metadata (page count, file size) is correct · chunks are
browsable · Semantic Search returns results for a real question about the document.

### Test 4 — Retrieval Explorer
Ask: *"What are the key financial highlights?"*
**Verify**: real chunks come back (not empty) · a latency number is shown · if Recall@5 is
measured, it's a real number, not blank.

### Test 5 — Query Playground
Ask the same or a similar question.
**Verify**: a generated answer appears · sources/citations are shown pointing back to real chunks.

### Test 6 — Single Evaluation
From Evaluation Center → Run Evaluation → ask one question.
**Verify**: Unified Score is shown · Faithfulness · Context Precision · Context Recall · which LLM
Judge model scored it.

### Test 7 — Golden Dataset Batch Evaluation
Run the Ardenmoor Golden Dataset (Chapter 4) as a full batch.
**Verify**: the run appears in the queue · progress updates as it runs · it reaches Completed ·
results/leaderboard show real per-question scores.

### Test 8 — Observer
Open the Observer page for your pipeline.
**Verify**: real metrics and charts appear (not blank) · any alert banners reflect real thresholds,
not placeholders.

### Test 9 — Diagnoser
If any question scored low in Test 7, open Diagnoser for that run.
**Verify**: a real failure code is shown — one of F-01 (Retrieval Miss), F-02 (Context Overflow),
F-03 (Hallucination), F-04 (Answer Incomplete), F-05 (Latency Spike), F-06 (Quality Drift) — never
a generic "failed" message.

### Test 10 — Improver
Open Improver for the same pipeline.
**Verify**: a real recommendation appears · a candidate configuration is shown · the diff against
your current configuration is real (not fabricated numbers).

### Test 11 — Pipeline Evolution
Open Evolution History.
**Verify**: version history is listed · Compare shows a real diff between two versions · Rollback
is available (you don't have to actually roll back — just confirm the option is real and clickable).

### Test 12 — Deployment
Go to Deployment Center and observe the gate decision for your pipeline's latest score:
- **Score ≥ 0.85** → should offer **automatic** deployment.
- **Score 0.70–0.84** → should require **human approval** before deploying.
- **Score < 0.70, or Faithfulness < 0.70** → should be **blocked outright**, no way around it.

You don't need to force all three scenarios in one session — just confirm the gate you actually hit
matches the rule above.

### Test 13 — Audit Logs
Open Audit Logs.
**Verify**: your pipeline creation, deployment, and any rollback all appear as real, timestamped
events · if any PII was in your test document, a redaction event appears.

### Test 14 — System Health
Open System Health.
**Verify**: Backend, Database, Redis, Prometheus, Grafana, and MLflow all show a real status (not
all silently blank).

[↑ Back to top](#table-of-contents)

---

## Chapter 6 — Expected Results, Quick Reference

| Screen | What you should see |
|---|---|
| Dashboard | Your pipeline is visible with a real status |
| Knowledge Base | Document shows **Indexed** |
| Retrieval Explorer | Real chunks returned for your query |
| Evaluation Center | Real metrics calculated (not blank) |
| Observer | Real telemetry visible |
| Diagnoser | A real failure classification (F-01…F-06) when applicable |
| Improver | A real recommendation, not a placeholder |
| Deployment | The gate rule from Test 12 holds |
| Audit Logs | Your actions appear as real, timestamped events |

[↑ Back to top](#table-of-contents)

---

## Chapter 7 — Types of Evaluation, Explained

It's easy to confuse these four — here's the real difference between them:

1. **Query Playground** — a sandbox. No score is produced, nothing is saved as a formal evaluation,
   nothing can be deployed from here. Safe for free experimentation.
2. **Single Evaluation** — one question, run for real. Produces a real Unified Score, runs the LLM
   Judge, and creates a permanent evaluation record.
3. **Batch Evaluation** — the entire Golden Dataset run at once. Produces a benchmark, a
   leaderboard across questions, failure analysis, and a basis for comparing pipeline versions.
4. **Production Monitoring (Observer)** — not something you trigger per-question. Continuous
   monitoring of a deployed pipeline over time: trends, alerts, drift.

[↑ Back to top](#table-of-contents)

---

## Chapter 8 — Pass/Fail Checklist

A quick-glance summary — use `MVP_VALIDATION_CHECKLIST.xlsx` (same folder) for the full tracked
version with notes per test.

| Test | Pass | Fail | Notes |
|---|:---:|:---:|---|
| Launch | ☐ | ☐ | |
| Create Pipeline | ☐ | ☐ | |
| Upload Document | ☐ | ☐ | |
| Knowledge Base | ☐ | ☐ | |
| Retrieval Explorer | ☐ | ☐ | |
| Query Playground | ☐ | ☐ | |
| Single Evaluation | ☐ | ☐ | |
| Batch Evaluation | ☐ | ☐ | |
| Observer | ☐ | ☐ | |
| Diagnoser | ☐ | ☐ | |
| Improver | ☐ | ☐ | |
| Pipeline Evolution | ☐ | ☐ | |
| Deployment | ☐ | ☐ | |
| Audit Logs | ☐ | ☐ | |
| System Health | ☐ | ☐ | |

**Found a bug?** Note it here, then report it properly using the template in
`MVP_VALIDATION_TASK.md`, Section 10 ("Reporting a Bug").

**Known issues** — don't report these again, they're already tracked:

| ID | What | Severity |
|---|---|---|
| KI-001 | EURI daily embedding quota can run out mid-session | Medium |
| KI-002 | Direct-Gemini free tier can rate-limit large ingests | Medium |
| KI-003 | RAGAS Faithfulness can occasionally score a correct answer too low | Low |
| KI-004 | `/documents/reprocess` isn't fully reliable yet | High |

Full detail on each: `verification/known-issues/`.

[↑ Back to top](#table-of-contents)
