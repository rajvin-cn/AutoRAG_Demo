# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Engineering Provenance

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# LOADOUT.md — Project Manifest Template

A LOADOUT is a project manifest that gives AI tools instant context about any project. Drop one at the root of every project so Claude Code knows what it's working with.

## Template

Copy this into your project root as `LOADOUT.md`:

```markdown
# Project Name

## Status

<!-- active | paused | archived -->

active

## One-Liner

<!-- What this project does in one sentence -->

## Stack

- Frontend:
- Backend:
- Database:
- Cache:
- AI/ML:
- Deployment:

## Key Files

| File           | Purpose           |
| -------------- | ----------------- |
| `src/main.py`  | Entry point       |
| `config/`      | Configuration     |
| `.env.example` | Required env vars |

## Architecture

<!-- 3-5 bullet points on how the system is structured -->

## Current State

<!-- What's built, what's not, what's broken -->

- [x] Auth working
- [x] Database schema
- [ ] RAG pipeline
- [ ] Deployment

## Commands

| Command                     | What it does       |
| --------------------------- | ------------------ |
| `npm run dev`               | Start frontend     |
| `uvicorn main:app --reload` | Start backend      |
| `docker compose up`         | Start all services |
| `pytest`                    | Run tests          |

## Context

<!-- Links to related docs, PRDs, designs -->

- PRD: `docs/PRD.md`
- Architecture: `docs/ARCHITECTURE.md`
- API Spec: `docs/API_SPEC.md`

## Last Updated

<!-- YYYY-MM-DD -->
```

## Why Use LOADOUTs

Without a LOADOUT, AI tools waste time asking:

- "What framework are you using?"
- "Where's the entry point?"
- "Is this deployed?"
- "What's the current state?"

With a LOADOUT, they know instantly.

## Where to Place

```
your-project/
├── LOADOUT.md              # Project manifest
├── CLAUDE.md              # Project OS logic (source of truth)
├── CLAUDE.md               # Claude Code rules (generated copy in some repos)
└── docs/                   # Detailed docs
```

LOADOUT = **what the project is**. Project context (**`CLAUDE.md`**) = **how to work on it**. Docs = **detailed specs**.

## Multi-Project Workspace

If you manage multiple projects, keep an index:

```
workspace/
├── INDEX.md                # Lists all projects + status
├── project-a/
│   └── LOADOUT.md
├── project-b/
│   └── LOADOUT.md
└── project-c/
    └── LOADOUT.md
```
