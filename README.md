# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)

---

# 🛡️ AutoRAG Architect – 9‑Agent Loop

## 🚀 Project Overview

A production‑ready, self‑improving Retrieval‑Augmented Generation (RAG) platform orchestrated by **LangGraph** with nine specialised agents (query rewriting, retrieval, reranking, evaluation, deployment, etc.).

- **Core stack**: FastAPI (Python 3.11), Next.js 14 (TypeScript), Terraform (AWS ECS Fargate, RDS, Qdrant), Expo (optional mobile), VS Code extension.
- **Key principles**: Correctness > speed, observability > convenience, rollback safety > automation.

## 📁 Repository Structure

```
.
├─ .claude/               # AI governance, specs, skill manifest, tasks
├─ .github/               # CI/CD workflows
├─ .vscode/               # VS Code workspace settings
├─ backend/               # FastAPI + LangGraph service
├─ frontend/              # Next.js 14 app (App Router)
├─ vscode-extension/     # VS Code extension source
├─ mobile/ (optional)      # Expo / React‑Native scaffold
├─ infra/                 # Terraform IaC (AWS by default)
├─ docs/                  # Architecture diagrams, runbooks
├─ scripts/               # Helper scripts (dev‑setup, lint‑on‑edit, …)
├─ MASTER_PROMPT.md       # AI‑driven scaffold instructions
├─ Makefile               # Common shortcuts (install, dev, lint, test)
├─ package.json           # Root pnpm workspace definition
├─ pnpm-workspace.yaml    # Workspace packages list
└─ readme.md              # You are reading it! 🎉
```

## ⚡ Quick Start (for developers & AI assistants)

1. **Install prerequisites** – see `MASTER_PROMPT.md` > Prerequisites.
2. **Run the scaffold** – ask an LLM to execute `MASTER_PROMPT.md` or run the commands manually.
3. **Set up the environment**:
   ```bash
   make install          # installs all workspace dependencies
   ./scripts/dev-setup.sh   # installs backend Python deps, etc.
   ```
4. **Verify linting**:
   ```bash
   make lint
   ```
5. **Start services** (in separate terminals):

   ```bash
   # Backend (FastAPI)
   uv run backend/main.py

   # Frontend (Next.js)
   cd frontend && pnpm dev
   ```

6. **Commit the scaffold**:
   ```bash
   git add .
   git commit -m "Initial monorepo scaffold with detailed folder creation steps"
   ```

## 📚 Documentation

- **`README.md`** – you are here.
- **`.claude/CLAUDE.md`** – core operating constitution.
- **`.claude/PLAN.md`** – 7‑week rollout roadmap.
- **`.claude/SKILL.md`** – team ownership and skill usage.
- **`.claude/TASKS.md`** – checklist of mergeable work items.
- **`docs/architecture.mermaid.md`** – Mermaid diagram of the system.

---

_Keep this repository version‑controlled. For every new project, copy `MASTER_PROMPT.md` and run it through your AI assistant to regenerate the full scaffold._
