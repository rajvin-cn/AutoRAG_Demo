# 📘 AutoRAG MVP Validation Guide v2.0

*File created by Mahesh Kumar, Project Lead.*

**Audience**: Any team member — no engineering background required.
**Estimated time**: 60–90 minutes.
**Goal**: Confirm the platform actually works end to end, and write down what you found.

> **Not a technical document.** This is a walkthrough you follow with your eyes and your mouse.
> If you hit something that needs real engineering detail (SQL, API payloads, Prometheus metric
> names), that lives in `verification/qa/MVP_TEST_CASES.md` — this guide links out to it
> only where needed, never assumes you've read it.
>
> **v2.0 (07-Aug-2026)**: restructured from a flat 14-test list into **15 chapters organized around
> business workflows**, not screens — each chapter is one thing AutoRAG actually does, in the order
> a real pipeline moves through them. The old structure tested Observer/Diagnoser/Improver as three
> disconnected screens; this version adds a dedicated capstone chapter (15) that proves they chain
> together into AutoRAG's real differentiator — a closed autonomous-improvement loop, not three
> features that happen to sit next to each other in the sidebar.

**Prerequisites**: Docker Desktop · Python 3.11 + `uv` · Node.js 18+ · your own free Supabase +
Gemini + Groq accounts, self-served (~15 min, no lead needed — see Setup below).

**Artifacts you'll use**: `Ardenmoor_Annual_Report_FY2025.pdf` · `golden_dataset.json` (both linked
in Chapter 7, nothing to download separately).

**By the end of this guide you will have:**
✅ Created a pipeline · ✅ Ingested a real document · ✅ Imported the Golden Dataset ·
✅ Run all four types of evaluation · ✅ Verified every MVP workflow · ✅ Proven the autonomous
Improve → Create v2 → Compare → Deploy loop closes for real · ✅ Completed release validation.

---

## Start Here — the whole guide in one map

```
  Setup (accounts, launch, reset)
        │
        ▼
  1. Pipeline Creation
        │
        ▼
  2. Document Ingestion  ──▶  3. Knowledge Base  ──▶  4. Retrieval  ──▶  5. Query Playground
        │
        ▼
  6. Single Evaluation  ──▶  7. Golden Dataset  ──▶  8. Batch Evaluation  ──▶  9. Eval Comparison
        │
        ▼
  10. Observer  ──▶  11. Diagnoser  ──▶  12. Improver
        │
        ▼
  13. Deployment  ──▶  14. Audit & Monitoring
        │
        ▼
  ⭐ 15. Auto Improvement & Pipeline Evolution (v1 → v2) — the capstone: everything
     above chained into one real closed loop, ending in Submit PASS / FAIL
```

Each chapter is a real, standalone workflow with its own Purpose / Steps / Expected. Follow them in
order — later chapters (especially 15) depend on pipeline state that earlier chapters create.

---

## Table of Contents

**Setup**
- [Prerequisites](#prerequisites-5-min)
- [Launch the Application](#launch-the-application-5-min)
- [Reset the Environment](#reset-the-environment)

**Workflow Chapters**
1. [Pipeline Creation](#chapter-1--pipeline-creation)
2. [Document Ingestion](#chapter-2--document-ingestion)
3. [Knowledge Base Validation](#chapter-3--knowledge-base-validation)
4. [Retrieval Workflow](#chapter-4--retrieval-workflow)
5. [Query Playground](#chapter-5--query-playground)
6. [Single Evaluation (RAGAS + LLM Judge)](#chapter-6--single-evaluation-ragas--llm-judge)
7. [Golden Dataset Management](#chapter-7--golden-dataset-management)
8. [Batch Evaluation](#chapter-8--batch-evaluation)
9. [Evaluation Comparison](#chapter-9--evaluation-comparison)
10. [Observer](#chapter-10--observer)
11. [Diagnoser](#chapter-11--diagnoser)
12. [Improver](#chapter-12--improver)
13. [Deployment Workflow](#chapter-13--deployment-workflow)
14. [Audit & Monitoring](#chapter-14--audit--monitoring)
15. ⭐ [Auto Improvement & Pipeline Evolution (v1 → v2)](#chapter-15--auto-improvement--pipeline-evolution-v1--v2--capstone)

**Wrap-Up**
- [Types of Evaluation, Explained](#types-of-evaluation-explained)
- [Expected Results, Quick Reference](#expected-results-quick-reference)
- [Pass/Fail Checklist](#passfail-checklist)

---

## Setup

### Prerequisites (5 min)

**Software you need installed:**

| Tool | Why |
|---|---|
| Docker Desktop | Runs Redis (always) and, if you use Mode 2, the whole backend |
| Python 3.11 + [`uv`](https://docs.astral.sh/uv/) | Runs the backend |
| Node.js 18+ | Runs the frontend |

**Get your environment file (`.env`):**

There is no shared, pre-filled `.env` your lead hands you — **every tester self-serves their own**,
using their own free accounts. This is deliberate, not a gap: Supabase's free tier is one project
per account, so it can't be shared across every tester at once. Nothing you set up this way touches
anyone else's data or credentials, and it takes about 15 minutes.

1. Copy the root [`.env.example`](../.env.example) template to `.env`, then copy that same filled-in
   file into `autorag-server/.env` and `autorag-client/.env` too.
2. Get the accounts/keys listed below and fill them into `.env`.
3. Full click-by-click steps (including the Supabase SQL you need to run): `MVP_TEST_CASES.md`,
   Section 2, "Creating Your Own Test Environment."

**API keys — the full list of what you need to get.** Three accounts, all free, none need a credit
card. This is the **complete list** — nothing else is required to run every chapter in this guide.

| # | Provider | What it's for | Get it at |
|---|---|---|---|
| 1 | **Supabase** | Database + vector store + document storage — the platform's entire data layer | [supabase.com](https://supabase.com) — sign up, create a project, copy the URL + `anon` key + `service_role` key from Project Settings → API |
| 2 | **Gemini** (Google AI Studio) | Chat fallback + all embeddings | [aistudio.google.com/apikey](https://aistudio.google.com/apikey) — sign in, click "Create API key," instant |
| 3 | **Groq** | Primary chat provider | [console.groq.com/keys](https://console.groq.com/keys) — sign in, create a free API key |

After you have all three, set `CHAT_PROVIDER_ORDER=groq,gemini` in your `.env` so your own keys are
actually used (the platform's own default chain expects a fourth provider, EURI, which you won't
have — see below).

**What you do *not* need to sign up for** — leave these blank in your `.env`, all three are
optional by design:

- **EURI** — the platform's default LLM gateway, but unlike Gemini/Groq it has no public self-serve
  free tier; a real key only comes from a project lead, and it's for shared dev/staging/production
  work, not individual testing. `CHAT_PROVIDER_ORDER=groq,gemini` above bypasses it completely.
- **KiMi** — an optional third fallback in the default chain. Not needed with Groq+Gemini already covering primary + fallback.
- **Cohere** — leave `COHERE_API_KEY` blank and the platform automatically falls back to a local
  reranker (BGE). This is expected behavior, not a missing feature.

**One real gotcha to know about before you start** (already tracked, don't report it as a new bug):
free-tier keys have real daily/rate limits. If embeddings or chat calls start failing partway
through a long testing session, that's most likely **KI-001** (EURI daily quota) or **KI-002**
(Gemini free-tier rate limit on large ingests) — see `verification/known-issues/`. Waiting until
the next day, or switching provider order, resolves both.

**Two launch modes** — pick one (details below):

- **Mode 1 (recommended)** — you run the backend and frontend yourself in two terminals. Faster to
  restart, easier to see errors.
- **Mode 2** — one `docker compose up --build` command runs everything in containers. Closer to
  how it runs in production, slower to start.

**How to reset the environment** — covered fully below. In short: one command wipes your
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

If `"status":"healthy"` isn't there, stop — fix the backend first (see Reset below, or ask your
lead).

[↑ Back to top](#table-of-contents)

---

### Launch the Application (5 min)

**Which mode should you actually use?**

| | Mode 1 (Development) | Mode 2 (Production Simulation) |
|---|---|---|
| **Use it when** | This is your default — almost every testing session | You specifically want to check the app behaves the same way it will in production (containerized), or you're validating a Docker-related change |
| **How it runs** | Backend and frontend run natively on your machine, in two terminals you control | Everything (backend, frontend, database connections, Redis, monitoring) runs inside Docker containers via one command |
| **Startup speed** | Fast — a few seconds | Slower — has to build/pull images first |
| **Restarting after a code change** | Fast (`--reload` on the backend, hot-reload on the frontend) | Slower — often needs a rebuild |
| **Seeing real error messages** | Easier — errors print straight to your terminal | Harder — you're reading container logs |

**Recommendation for MVP validation**: use **Mode 1** unless you have a specific reason to test
the containerized setup. It's faster to work with and easier to debug if something goes wrong.
Both modes point at the same database and produce the same real results — this is about how the
app is *run*, not what it *does*.

**Mode 1 — two terminals, run it yourself**

Terminal 1 — Backend:
```bash
cd autorag-server
uv run uvicorn app.main:app --reload --port 8000
```

Terminal 2 — Frontend:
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

**Mode 2 — one command, everything in containers**

```bash
docker compose up --build
```

**Verify:** run `docker compose ps` — every service should show `Up` or `healthy`, none should
show `Exited` or `Restarting`.

**If a port is already in use**

If `uvicorn` or `npm run dev` fails to start with an error like "address already in use" or
`EADDRINUSE`, something is already listening on port 8000 or 3000 — usually a backend/frontend
process left over from a previous session that didn't shut down cleanly.

First, check if it's actually healthy — a leftover process from *your own* earlier session is
often fine to just reuse:
```bash
curl http://localhost:8000/health
```
If that returns `"status":"healthy"`, you don't need to kill anything — it's already the backend
you need, just skip straight to starting the frontend.

If it's not responding (or you want a clean restart anyway), kill the stale process:

Windows:
```powershell
netstat -ano | findstr :8000        # find the PID using the port
taskkill /PID <pid> /F              # kill it
```

macOS / Linux:
```bash
lsof -ti:8000 | xargs kill -9
```

(Swap `8000` for `3000` if it's the frontend port that's stuck.) Then re-run the launch commands
above.

[↑ Back to top](#table-of-contents)

---

### Reset the Environment

Before you start testing, get a clean slate. There's one script for this:
`scripts/project_reset.py`, run from `autorag-server/`.

**Reset only — the command you'll use every time**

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

**Use this at the start of every testing session.** You want an empty environment so the 15
chapters below are testing the real click-by-click journey, not a shortcut.

**Seed Demo — a different tool, for a different job**

```bash
ENVIRONMENT=local uv run python ../scripts/project_reset.py seed-demo
```

Creates a demo pipeline, uploads the real Ardenmoor annual report, runs ingestion, and runs one
evaluation to create a baseline. **When to use it**: demos, presentations, or a quick smoke-test —
never for MVP validation. If you seed-demo and then "test" the pipeline it built, you're not
testing the real create → upload → evaluate journey a real user goes through. Reset only, then do
the 15 chapters yourself.

[↑ Back to top](#table-of-contents)

---

## Chapter 1 — Pipeline Creation

**Purpose**: create and configure a new RAG pipeline — the entry point every other chapter depends
on.

**Steps**: go to **Pipeline Studio** (Configurator) → give it a name → walk through the 6 steps →
Launch.

**Expected**: ✅ Pipeline appears with status **Draft** · ✅ Configuration Status panel reflects
your real inputs (name, chunking strategy, retrieval settings, LLM choice) — never a default that
doesn't match what you picked.

[↑ Back to top](#table-of-contents)

---

## Chapter 2 — Document Ingestion

**Purpose**: upload → parse → chunk → embed → index — the pipeline that turns a raw document into
retrievable content.

**Steps**: go to **Documents** for your pipeline → upload
`verification/artifacts/Ardenmoor_Annual_Report_FY2025.pdf`.

**Expected**: ✅ Status moves `uploaded` → `processing` → **`indexed`** (or `failed`, with a real
error shown — not a silent stall) · ✅ Chunks created (non-zero count) · ✅ Embeddings generated ·
roughly 30–90 seconds for this 113-page document on the default provider.

[↑ Back to top](#table-of-contents)

---

## Chapter 3 — Knowledge Base Validation

**Purpose**: confirm the content Chapter 2 ingested is actually browsable and searchable — "Indexed"
in status only isn't enough.

**Steps**: open **Knowledge Base** for this pipeline.

**Expected**: ✅ the document appears with correct metadata (page count, file size) · ✅ chunks are
browsable · ✅ Semantic Search returns real results for a real question about the document's actual
content — never "0 chunks" sitting next to a document that shows Indexed.

[↑ Back to top](#table-of-contents)

---

## Chapter 4 — Retrieval Workflow

**Purpose**: validate the full retrieval stack — query rewrite → hybrid search → cross-encoder
reranking → context compression — runs end to end, not just "some chunks came back."

**Steps**: open **Retrieval Explorer**, ask: *"What are the key financial highlights?"*

**Expected**: ✅ a non-empty, ranked list of real chunks comes back · ✅ a real latency figure is
shown · ✅ if the retrieval pipeline's stage breakdown is visible, each stage (rewrite/hybrid/
rerank/compress) shows real data rather than a blank — this is the same 4-stage stack described in
CLAUDE.md's Rule 50 · ✅ Recall@5 is a real number when measured, or an honest "Not Measured" —
never a fabricated percentage.

[↑ Back to top](#table-of-contents)

---

## Chapter 5 — Query Playground

**Purpose**: end-to-end RAG answer generation in a sandbox — no evaluation runs, no score is
produced, nothing here is saved as a formal record.

**Steps**: ask the same or a similar question in **Query Playground**.

**Expected**: ✅ a generated answer appears · ✅ sources/citations are shown pointing back to real
retrieved chunks · ✅ confirm nothing here produces a Unified Score or a deployment-eligible
record — that's expected sandbox behavior, not a missing feature.

[↑ Back to top](#table-of-contents)

---

## Chapter 6 — Single Evaluation (RAGAS + LLM Judge)

**Purpose**: run one question for real — this produces a permanent evaluation record, scored by
real RAGAS metrics and a real LLM Judge, unlike Chapter 5's sandbox.

**Steps**: from **Evaluation Center** → Run Evaluation → ask one question.

**Expected**: ✅ Unified Score is shown, a real number 0.0–1.0 · ✅ Faithfulness is shown (below
0.70 is a non-negotiable hard block, see Chapter 13) · ✅ Context Precision and Context Recall are
shown, not blank · ✅ which LLM Judge provider/model actually scored this run is shown (per
ADR-012, the judge can run on a different provider chain than generation).

[↑ Back to top](#table-of-contents)

---

## Chapter 7 — Golden Dataset Management

**Purpose**: create/import → review → publish a reusable question set — the input Chapter 8's
Batch Evaluation depends on.

A ready-made set of **30 real questions with known-correct answers**, built specifically against
the Ardenmoor PDF, ships with this repo so you don't have to author your own.

📄 **Dataset file**: [`golden_dataset.json`](../golden_datasets/ardenmoor/generated/golden_dataset.json)
(30 questions, verified clean — see the encoding warning below before picking a different file from
the same folder).

| Fact | Value |
|---|---|
| Total questions | 30 |
| Categories | 8 (Company Overview, Business Segments & Products, Financial Statements, Financial Ratios & KPIs, Governance & Leadership, Risk Management, Sustainability/ESG, Corporate Actions) |
| Difficulty split | 13 Easy / 13 Medium / 4 Hard |
| Expected completion time (once running Chapter 8's batch) | Roughly 25–30 minutes for all 30 questions (~50s/question is the real historical average from a 31-question batch run on this same dataset) |
| Expected score | **No fixed target — there isn't one honest number to expect.** Score depends on your pipeline's real chunking/retrieval/LLM configuration, so don't treat any single figure as a pass/fail bar. As a real reference point (not a target to match): the last full documented run against this dataset averaged **Unified Score 0.528** (Faithfulness 0.61, Context Recall 0.43 — weakest, Answer Relevancy 0.95 — strongest), on a *different* pipeline configuration than yours will likely use. What actually matters is that scores are **real and non-uniform** — judge against the deployment gate table in Chapter 13, not this one historical number. |

**Steps**:
1. **Import** — go to the Datasets page → Import/Export tab → upload
   [`golden_dataset.json`](../golden_datasets/ardenmoor/generated/golden_dataset.json) → the UI
   shows a column-mapping step (map the file's `question`/`ground_truth_answer`/`category`/
   `difficulty` columns to the real question fields) → confirm the import.
2. **Publish** — a dataset version must be marked **Published** before it can be used in a batch
   run. Draft versions are rejected.
3. **Verify** — confirm all 30 questions show up in the dataset.

**Expected**: ✅ all 30 questions imported and visible · ✅ dataset version reaches **Published**
(a Draft version correctly refuses to run in Chapter 8 — that's the platform enforcing its own
rule, not a bug).

> ⚠️ **Don't use `golden_dataset_import_ready.json`** from the same folder, despite the name —
> it has real character-encoding corruption (garbled em-dashes, e.g. `â€"` instead of `—`, in
> `reference_context` fields), plus a `page_number` type mismatch against the original.
> `golden_dataset.json` (linked above) is the clean, correct file. The `.csv` version in the same
> folder is also clean and works equally well if you'd rather import via CSV.

[↑ Back to top](#table-of-contents)

---

## Chapter 8 — Batch Evaluation

**Purpose**: run the entire Golden Dataset against your pipeline in one benchmark pass — this is
how a whole pipeline configuration gets scored, not just one question.

**Steps**: run the Ardenmoor Golden Dataset (Chapter 7) as a full batch.

**Expected**: ✅ the run appears in the queue immediately · ✅ progress updates as questions
complete (not stuck at 0%) · ✅ it reaches a terminal state — **Completed** (or Failed, with a
real reason) · ✅ results/leaderboard show real per-question scores — 30 rows, non-uniform.

[↑ Back to top](#table-of-contents)

---

## Chapter 9 — Evaluation Comparison

**Purpose**: confirm the platform's comparison view handles the state you're actually in right now
honestly — you likely have only one pipeline version at this point (v1, from Chapters 1–8), with no
`v2` yet.

**Steps**: open **Evaluation Center → Compare**.

**Expected**: ✅ with only one version so far, Compare shows an honest "not enough data yet" /
insufficient-versions state — **not** a fabricated score or diff. This is a real, useful check on
its own: a platform that invents a comparison when there's nothing yet to compare would be a
release blocker, not a cosmetic issue.

> **Why this chapter is short**: this app's comparison view is version-based, not an arbitrary
> "pick any two evaluation runs" picker — so the *meaningful* v1-vs-v2 comparison, with a real score
> delta, is exactly what Chapter 15's capstone produces and verifies. Come back to this same screen
> there once `v2` is real.

[↑ Back to top](#table-of-contents)

---

## Chapter 10 — Observer

**Purpose**: continuous production monitoring of a pipeline over time — trends, alerts, drift —
distinct from the one-shot evaluations in Chapters 6 and 8.

**Steps**: open the **Observer** page for your pipeline.

**Expected**: ✅ real metrics and charts appear once at least one evaluation has run (empty before
that is correct, not a bug) · ✅ any alert banners reflect real threshold breaches, never a
placeholder alert with nothing behind it.

[↑ Back to top](#table-of-contents)

---

## Chapter 11 — Diagnoser

**Purpose**: automatic root-cause classification when a question scores low — never a generic
"failed" message.

**Steps**: if any question scored low in Chapter 8, open **Diagnoser** for that run.

**Expected**: ✅ a real failure code is shown — one of:

| Code | Meaning |
|---|---|
| F-01 | Retrieval Miss — retrieved chunks empty or all low-score |
| F-02 | Context Overflow — token count exceeds budget |
| F-03 | Hallucination — Faithfulness below the 0.70 hard floor |
| F-04 | Answer Incomplete — low score but Faithfulness was fine |
| F-05 | Latency Spike — p95 latency over 3000ms |
| F-06 | Quality Drift — sustained decline across multiple runs |

[↑ Back to top](#table-of-contents)

---

## Chapter 12 — Improver

**Purpose**: generate a real, specific candidate configuration in response to Diagnoser's finding —
this is a *suggestion*, not yet applied to your pipeline.

**Steps**: open **Improver** for the same pipeline.

**Expected**: ✅ a real recommendation appears (a specific proposed change, not a vague "try
again") · ✅ a real candidate configuration is shown · ✅ the diff against your current
configuration is real, not fabricated numbers.

> This chapter validates the *recommendation* only. Actually applying it, creating a new pipeline
> version, and proving the loop closes is Chapter 15's job — don't click Apply yet if you want to
> follow the chapters in order.

[↑ Back to top](#table-of-contents)

---

## Chapter 13 — Deployment Workflow

**Purpose**: the non-bypassable Unified Score gate that decides whether a pipeline can go live.

**Steps**: go to **Deployment Center** and observe the gate decision for your pipeline's latest
score.

**Expected**:

| Unified Score | Faithfulness | Behavior |
|---|---|---|
| ≥ 0.85 | ≥ 0.70 | **Automatic** deployment |
| 0.70 – 0.84 | ≥ 0.70 | **Human approval required** before deploying |
| < 0.70 | any | **Blocked outright**, no way around it |
| any | < 0.70 | **Blocked outright** — Faithfulness hard floor overrides everything else |

You don't need to force all three scenarios in one session — just confirm the gate you actually hit
matches the rule above.

[↑ Back to top](#table-of-contents)

---

## Chapter 14 — Audit & Monitoring

**Purpose**: confirm every meaningful action is permanently, honestly recorded, and every
supporting service reports its real status.

**Steps**: open **Audit Logs**, then **System Health**.

**Expected**:
- ✅ Audit Logs — your pipeline creation, deployment, and any rollback all appear as real,
  timestamped events · editability is none (audit entries can never be edited or deleted, by
  anyone) · if any PII was in your test document, a redaction event appears.
- ✅ System Health — Backend, Database, Redis, Prometheus, Grafana, and MLflow all show a real,
  current status — never all silently blank.

[↑ Back to top](#table-of-contents)

---

## Chapter 15 — Auto Improvement & Pipeline Evolution (v1 → v2) ⭐ CAPSTONE

**Purpose**: this is AutoRAG's flagship differentiator — a closed autonomous-optimization loop, not
three disconnected screens. Every chapter before this one validated one *piece* of the loop in
isolation; this chapter proves the pieces actually **chain together for real**:

```
Pipeline v1 (Ch.1-2)
      │
      ▼
Evaluation (Ch.6/8)
      │
      ▼
Observer analysis (Ch.10)
      │
      ▼
Diagnoser classification (Ch.11)
      │
      ▼
Improver recommendation (Ch.12)
      │
      ▼
Click Apply  ⟶  real Pipeline Version v2 created            ◀── new in this chapter
      │
      ▼
Evaluate v2                                                 ◀── new in this chapter
      │
      ▼
Version Comparison — v1 vs v2, real score delta             ◀── new in this chapter
      │
      ▼
Deployment decision (Ch.13, now against v2's real score)
      │
      ▼
Audit Log entry + Evolution History updated                 ◀── new in this chapter
```

**Steps**:
1. Confirm you have a real Chapter 6/8 evaluation and, ideally, a Chapter 11 Diagnoser finding and
   a Chapter 12 Improver recommendation already in place for v1.
2. Open **Improver**, pick a real candidate, and click **Apply**.
3. Confirm a new **pipeline version (v2)** is created — check the pipeline's version indicator or
   Evolution History.
4. Run a real evaluation against v2 — a Single Evaluation (Chapter 6) or a full Batch Evaluation
   (Chapter 8) both work, as long as v2 ends up with a real score.
5. Open **Compare** (either Evaluation Center's Compare tab from Chapter 9, or Evolution History's
   Compare) — this time with two real versions to compare.
6. Open **Deployment Center** for v2.
7. Open **Audit Logs**.
8. Open **Evolution History**.

**Expected**: ✅ Applying a candidate creates a genuinely new pipeline version, not a mutation of
v1 in place · ✅ v2 gets a real, independent evaluation score · ✅ Compare now shows a **real score
delta** between v1 and v2 (an actual Unified Score difference, e.g. "+0.07" or "-0.03" — not just a
config field diff) · ✅ Deployment Center's gate decision for v2 matches Chapter 13's rule against
v2's *own* score, not v1's · ✅ Audit Logs shows the version-creation event as a real, timestamped
entry · ✅ Evolution History lists both v1 and v2 with their real, independent scores and offers
Rollback as a real, clickable option.

**This is the chapter to fail loudly if any single link breaks** — a candidate that doesn't
actually apply, a v2 that silently reuses v1's score, or a Compare view that still shows "not
enough data" after v2 exists, are all real release blockers, not cosmetic issues.

[↑ Back to top](#table-of-contents)

---

## Types of Evaluation, Explained

It's easy to confuse these four — here's the real difference between them:

1. **Query Playground** (Chapter 5) — a sandbox. No score is produced, nothing is saved as a formal
   evaluation, nothing can be deployed from here. Safe for free experimentation.
2. **Single Evaluation** (Chapter 6) — one question, run for real. Produces a real Unified Score,
   runs the LLM Judge, and creates a permanent evaluation record.
3. **Batch Evaluation** (Chapter 8) — the entire Golden Dataset run at once. Produces a benchmark, a
   leaderboard across questions, failure analysis, and a basis for comparing pipeline versions.
4. **Production Monitoring / Observer** (Chapter 10) — not something you trigger per-question.
   Continuous monitoring of a deployed pipeline over time: trends, alerts, drift.

[↑ Back to top](#table-of-contents)

---

## Expected Results, Quick Reference

| Chapter | What you should see |
|---|---|
| 1. Pipeline Creation | New pipeline, status Draft, config matches your real inputs |
| 2. Document Ingestion | Document reaches Indexed with a non-zero chunk count |
| 3. Knowledge Base | Document, metadata, chunks, and search all show real data |
| 4. Retrieval Workflow | Real ranked chunks returned; latency shown |
| 5. Query Playground | Generated answer with real sources/citations; no score produced (sandbox) |
| 6. Single Evaluation | Unified Score, Faithfulness, Context Precision/Recall, LLM Judge all shown |
| 7. Golden Dataset | All 30 questions imported and Published |
| 8. Batch Evaluation | Queue, progress, completion, and leaderboard all real (30 questions) |
| 9. Evaluation Comparison | Honest "not enough data" state with only v1 present |
| 10. Observer | Real metrics/charts; alerts only on genuine threshold breaches |
| 11. Diagnoser | Real failure code shown (F-01 through F-06), never a generic "failed" |
| 12. Improver | Real recommendation, candidate config, and configuration diff |
| 13. Deployment | Gate matches the rule: ≥0.85 auto / 0.70-0.84 approval / <0.70 or Faithfulness<0.70 blocked |
| 14. Audit & Monitoring | Every real action appears as a timestamped, permanent, unedited entry; all services show real status |
| 15. Auto Improvement (capstone) | Real v2 created, independently scored, compared against v1 with a real delta, deployed/audited consistently |

[↑ Back to top](#table-of-contents)

---

## Pass/Fail Checklist

A quick-glance summary — use `MVP_VALIDATION_CHECKLIST.xlsx` (same folder) for the full tracked
version with notes per chapter.

| Chapter | Pass | Fail | Notes |
|---|:---:|:---:|---|
| 1. Pipeline Creation | ☐ | ☐ | |
| 2. Document Ingestion | ☐ | ☐ | |
| 3. Knowledge Base Validation | ☐ | ☐ | |
| 4. Retrieval Workflow | ☐ | ☐ | |
| 5. Query Playground | ☐ | ☐ | |
| 6. Single Evaluation | ☐ | ☐ | |
| 7. Golden Dataset Management | ☐ | ☐ | |
| 8. Batch Evaluation | ☐ | ☐ | |
| 9. Evaluation Comparison | ☐ | ☐ | |
| 10. Observer | ☐ | ☐ | |
| 11. Diagnoser | ☐ | ☐ | |
| 12. Improver | ☐ | ☐ | |
| 13. Deployment Workflow | ☐ | ☐ | |
| 14. Audit & Monitoring | ☐ | ☐ | |
| 15. Auto Improvement & Pipeline Evolution ⭐ | ☐ | ☐ | |

**Found a bug?** Note it here, then report it properly using the template in
`MVP_TEST_CASES.md`, Section 10 ("Reporting a Bug").

**Known issues** — don't report these again, they're already tracked:

| ID | What | Severity |
|---|---|---|
| KI-001 | EURI daily embedding quota can run out mid-session | Medium |
| KI-002 | Direct-Gemini free-tier can rate-limit large ingests | Medium |
| KI-003 | RAGAS Faithfulness can occasionally score a correct answer too low | Low |
| KI-004 | `/documents/reprocess` isn't fully reliable yet | High |

Full detail on each: `verification/known-issues/`.

[↑ Back to top](#table-of-contents)
