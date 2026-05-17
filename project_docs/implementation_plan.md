# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️
## 🚀 v2.4 SKELETON ARCHITECTURE PLAN 🚀

---
# AutoRAG Engineering Provenance
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)
---

# 1. Backend: `autorag_server` (FastAPI + LangGraph)

### Root Structure
- `main.py`: Application entry point.
- `requirements.txt`: Python dependencies.
- `Dockerfile`: Containerization blueprint.
- `.env.example`: Template for secrets (Qdrant, OpenAI, Postgres).

### `app/` Directory
- `api/`: Versioned API routes.
- `core/`: Config, Security, Constants.
- `graph/`: **LangGraph Orchestration Engine**.
    - `state.py`: The `GraphState` Pydantic model.
    - `nodes.py`: Implementation of the 9 agent nodes.
    - `workflow.py`: Logic for conditional edges and graph compilation.
- `services/`: Reusable business logic (Retrieval, Scoring).
- `models/`: Database and API schemas.
- `db/`: Qdrant and PostgreSQL clients.

---

# 2. Frontend: `autorag_client` (Next.js 14)

### Root Structure
- `package.json`: JS dependencies.
- `tailwind.config.js`: Design system tokens.
- `next.config.js`: Next.js configuration.

### `app/` (App Router)
- `layout.tsx`: Global navigation and branding.
- `page.tsx`: Landing page (Quick Stats).
- `dashboard/`: Real-time Agent Loop Visualizer.
- `configurator/`: Pipeline setup wizard.
- `evaluations/`: Deep-dive RAGAS and Unified Score trends.

### `components/`
- `agents/`: Real-time status cards for the 9 agents.
- `charts/`: Score distributions and latency histograms.
- `ui/`: Glassmorphism-style design components.

---

# 3. Structural Standards (MANDATORY)

1. **Naming**: Use `snake_case` for Python and `PascalCase` for React components.
2. **Typing**: 100% Type Hints (Python) and 100% TypeScript (React).
3. **Contracts**: Frontend interfaces MUST match Backend Pydantic models.
4. **Statelessness**: No local state in agent nodes; use the LangGraph `GraphState`.

---
