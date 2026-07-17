# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️
# SETUP GUIDE v1.0

**Author**: AutoRAG Engineering Team
**Audience**: All team members
**Updated**: 17-Jul-2026

---

# Detailed Setup Guide

> For the fast path (pick a mode, run the commands), see the root [README.md](../../README.md#4-quick-start) Quick Start section. This doc covers everything the Quick Start skips: full prerequisite detail, every `.env` variable, and the step-by-step walkthrough for a brand-new machine.

## Prerequisites

### ✅ Complete Setup — Do These In Order

| Step | What to Do | Details |
|------|------------|---------|
| **1** | Install Docker Desktop | See below |
| **2** | Install Git | See below |
| **3** | Create a Supabase account | See below |
| **4** | Get your EURI API key | See below |
| **5** | Verify all tools work | See below |
| **6** | Clone the repo | See below |
| **7** | Create your `.env` file | See below |
| **8** | Start everything | See root README's Quick Start |

---

### Step 1 — Install Docker Desktop

Docker runs all project services (database, backend, frontend) in containers — no manual installs needed.

- Download: [docker.com/get-started](https://www.docker.com/get-started/)
- After install, open **Docker Desktop** and wait for it to show "Engine running"
- Verify: `docker --version` → should print `Docker version 24.x or higher`

> 💡 Docker Desktop includes Docker Compose — installing Docker gives you both.

---

### Step 2 — Install Git

Git lets you download the project code and contribute changes.

- Download: [git-scm.com](https://git-scm.com/downloads)
- Verify: `git --version` → should print `git version 2.40.x or higher`

---

### Step 3 — Create a Supabase Account

Supabase provides the database, vector search, and file storage for this project.

1. Go to [supabase.com](https://supabase.com) → Sign up (free)
2. Create a new project — note your **project name** and **database password**
3. Go to **Settings → API** — you'll need these values below:
   - **Project URL** → `SUPABASE_URL`
   - **anon key** → `SUPABASE_KEY`
4. Go to **Settings → Database** → copy the **Session Pooler** connection string → `SUPABASE_DB_URL`

---

### Step 4 — Get Your EURI API Key

EURI is a unified gateway that provides access to Gemini, KiMi, Cohere, and embedding models — this is the default transport and needs no extra setup.

- Get your key from your team lead — it starts with `euri-`
- Paste it into your `.env` file below as `EURI_API_KEY` — `GEMINI_API_KEY`/`KIMI_API_KEY` are used as a fallback if `EURI_API_KEY` is unset, for backward compatibility with older `.env` files that only set those two

> **17-Jul-2026 — direct-provider bypass (optional)**: if you have your own real Google AI Studio key and want to skip EURI for Gemini calls, set `GEMINI_BASE_URL`, put your real key in `GEMINI_API_KEY`, and set `GEMINI_CHAT_MODEL` + `GEMINI_EMBEDDING_MODEL` to the real model IDs from your AI Studio console — leaving any of the three blank while `GEMINI_BASE_URL` is set makes the app **fail to start** (fail-fast, not a silent fallback). Same pattern exists for KiMi via `KIMI_BASE_URL`/`KIMI_CHAT_MODEL`. See `app/core/config.py`'s `resolve_gemini()`/`resolve_kimi()`.

> ⚠️ **Cohere API key** is optional for local development — leave it blank if you don't have one.

---

### Step 5 — Verify Everything Is Installed

Paste these into your terminal — each should print a version number, not an error:

```bash
docker --version          # Expected: Docker version 24.x or higher
docker compose version    # Expected: Docker Compose version v2.x or higher
git --version             # Expected: git version 2.40.x or higher
```

> ⚠️ If any command says "command not found", go back and install that tool before continuing.

---

> ⚠️ **Running the backend natively (without Docker)?** If your team lead has asked you to run `autorag-server` directly on your machine, you also need:
>
> | Tool | Version | How to Install |
> |------|---------|---------------|
> | **Python** | 3.11 | [python.org/downloads](https://www.python.org/downloads/) |
> | **uv** *(Python package manager)* | Latest | `pip install uv` or [docs.astral.sh/uv](https://docs.astral.sh/uv/getting-started/installation/) |
>
> Then set up the backend:
> ```powershell
> cd autorag-server
> uv venv          # Create virtual environment
> uv sync          # Install all Python packages
> ```
> See [troubleshooting.md](troubleshooting.md) if you hit errors on Windows.

---

## Get the Code

```bash
git clone https://github.com/euron-sudh/PROJECT-6-AutoRAG-Architect.git
cd PROJECT-6-AutoRAG-Architect
```

> 💡 `git clone` downloads a full copy of the project to your machine. `cd` moves your terminal into that folder.
> If you're an internal team member, use the repo URL shared by your lead instead.

---

## Environment Variables — Full Reference

> 💡 An **environment file** (`.env`) is a private text file that holds secret values like API keys. It is never committed to Git — it stays only on your machine.

No `.env.example` template exists — this project's secrets policy is that
team leads distribute the real, pre-filled `.env` file directly to each team
member. **Do not create your own from scratch.** Ask your lead for the file,
then place it at the repo root as `.env` and copy the same file into
`autorag-server/.env` and `autorag-client/.env`.

Your real `.env` will look like this (values below are illustrative — get
the actual values from your lead, never invent your own):

```env
# ── AI APIs — EURI Unified Gateway (default transport) ───────────
# EURI gateway unifies all LLM + embedding providers (Gemini, KiMi, Cohere).
EURI_BASE_URL=https://api.euron.one/api/v1/euri
EURI_API_KEY=paste-your-euri-gateway-key-here
# Legacy fallback: if EURI_API_KEY is unset, the code falls back to whatever
# is in GEMINI_API_KEY/KIMI_API_KEY (older .env files store the EURI key here)
GEMINI_API_KEY=paste-your-euri-gateway-key-here
KIMI_API_KEY=paste-your-euri-gateway-key-here

# ── Optional: bypass EURI for a specific provider (17-Jul-2026) ──
# Leave all of these blank to keep using EURI (the default). Setting a
# *_BASE_URL requires its matching *_CHAT_MODEL (and *_EMBEDDING_MODEL for
# Gemini) or the app fails to start -- no model ID is ever guessed.
# GEMINI_BASE_URL=https://generativelanguage.googleapis.com/v1beta/openai
# GEMINI_CHAT_MODEL=
# GEMINI_EMBEDDING_MODEL=
# KIMI_BASE_URL=
# KIMI_CHAT_MODEL=

# ── Supabase (Database + Vector Search + Storage) ────────────────
# Get these from: supabase.com → your project → Settings → API
SUPABASE_URL=https://your-project-id.supabase.co
SUPABASE_KEY=your-anon-public-key-here
SUPABASE_DB_URL=postgresql://postgres:your-password@db.your-project-id.supabase.co:5432/postgres

# ── Database (Supabase Cloud — same DB Docker Cloud mode uses by default) ─
DATABASE_URL=postgresql+asyncpg://postgres:your-password@db.your-project-id.supabase.co:5432/postgres

# ── Cache & Task Queue ──────────────────────────────────────────
REDIS_URL=redis://localhost:6379

# ── Safety Settings ───────────────────────────────────────────────
PII_MASKING_ENABLED=false       # Set to true in staging and production
UNIFIED_SCORE_GATE=0.70         # Must be 0.85 in staging and production

# ── Notifications (Optional — leave blank for local dev) ─────────
SENDGRID_API_KEY=
TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_FROM_NUMBER=
```

> 🔑 **Getting your keys:**
> - **GEMINI_API_KEY** / **KIMI_API_KEY**: Same EURI gateway key, from your EURI API provider dashboard (unified gateway for Gemini, KiMi, Cohere) — pasted into both var names
> - **Supabase values**: Go to [supabase.com](https://supabase.com) → create project → Settings → API tab
>   - Copy **Project URL** → `SUPABASE_URL`
>   - Copy **anon key** → `SUPABASE_KEY`
>   - Database tab → copy connection string → `SUPABASE_DB_URL`
>
> **This is just the essentials — the real `.env` from your lead has the full variable set.**

## Database Connection Pool Settings

The default local pool settings (set in `autorag-server/app/core/config.py`) are intentionally small for the shared dev Supabase instance:

```python
db_pool_size = 5
db_max_overflow = 2
db_pool_timeout_seconds = 30
db_pool_recycle_seconds = 1800
```

Production/staging override these via `DB_POOL_SIZE` / `DB_MAX_OVERFLOW` env vars for higher concurrency. See [docker-guide.md](docker-guide.md) §10 for the incident that led to these defaults, and [troubleshooting.md](troubleshooting.md) for the `TooManyConnectionsError` fix.

---

## What's Next

Once your `.env` is in place, go back to the root [README.md](../../README.md#4-quick-start) and pick a launch mode.

## See Also

| Need... | Read... |
|---------|---------|
| Docker mode details (Cloud vs Local database) | [docker-guide.md](docker-guide.md) |
| Daily developer commands, Git workflow | [development.md](development.md) |
| Something went wrong | [troubleshooting.md](troubleshooting.md) |
