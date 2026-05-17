# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️

## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---

# AutoRAG Development Notes

**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 17-May-2026 17:01 (IST)

---

# Technology Stack Specification - AutoRAG Architect

This document defines the **authoritative tech stack, library versions, and coding standards** for the AutoRAG Architect monorepo.

---

## 1. Core Frameworks & Runtimes

| Component              | Technology | Version / Range | Purpose                           |
| ---------------------- | ---------- | --------------- | --------------------------------- |
| **Backend Runtime**    | Python     | `^3.11`         | Core processing engine            |
| **Frontend Runtime**   | Node.js    | `^20.0.0`       | Next.js and npm environments      |
| **Package Manager**    | npm        | `^10.0.0`       | Monorepo package orchestrator     |
| **Monorepo Build**     | Turborepo  | `^1.12.0`       | High-speed build/test caching     |
| **Backend Framework**  | FastAPI    | `^0.100.0`      | High-performance, typed REST APIs |
| **Agent Orchestrator** | LangGraph  | `^0.1.0`        | State-machine node orchestration  |
| **Frontend Framework** | Next.js    | `14.2.3`        | App Router-based visualization UI |

---

## 2. Monorepo Organization

The project uses **npm workspaces** to orchestrate independent packages:

```
PROJECT-6-AutoRAG-Architect/
├── package.json               # Monorepo root (npm workspaces config)
├── turbo.json                 # Turbo caching & pipelines configuration
├── backend/                   # Python FastAPI & LangGraph service
│   ├── pyproject.toml         # ruff, mypy, pytest config (not a package manager)
│   ├── requirements.txt       # Runtime Python dependencies
│   ├── requirements-dev.txt   # Dev + test dependencies
│   └── main.py                # FastAPI entrypoint
├── frontend/                  # Next.js 14 Dashboard
│   └── package.json           # Frontend workspace package
└── vscode-extension/          # Custom developer helper tools
```

---

## 3. Python Standards & Tooling

To ensure elite code quality across all **29 contributors**, the python backend enforces strict linting and formatting gates:

### Automated Formatters

- **Ruff** (Replaces Black, Flake8, and Isoort): Enforces styling rules and imports organization.
- **MyPy**: Enforces 100% strict type safety.
- **Pytest**: Backend unit and integration testing engine.

### Mandatory Coding Rules

1. **Separation of Concerns**: Keep agent logic (LangGraph nodes) strictly separated from the HTTP transport layer (FastAPI routes).
2. **Stateless Operations**: No global states or mutable variables are allowed inside agent nodes. All data must flow through the typed **LangGraph State**.
3. **Typing**: The use of `Any` is strictly forbidden unless explicitly justified. Use Pydantic models for all API schemas.

---

## 4. Frontend Standards

The frontend dashboard is built to give a premium, glassmorphic visual experience for tracking agent evaluation cycles:

- **Framework**: Next.js 14 (App Router)
- **Styling**: Vanilla CSS (Tailwind CSS only permitted if explicitly configured via workspace variables).
- **State Management**: React Context / Hooks (stateless server-side rendering preferred).
- **Formatters**: Prettier + ESLint.
