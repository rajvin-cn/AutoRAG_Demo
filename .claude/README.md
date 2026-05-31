# .claude/ — AI Engineering Operating System

This folder contains AutoRAG's governance, rules, and architectural guidance for AI development.

## Structure

```
.claude/
│
├── CLAUDE.md                # MASTER GOVERNANCE CONTRACT (read first)
├── PLAN.md                  # 6-phase roadmap + team assignments
├── TASK_TRACKER.md          # Unified execution board (25 people)
├── MEMORY.md                # Institutional learnings & anti-patterns
├── NAMING_REFERENCE.md      # Task ID mapping (old→new format)
│
├── adr/                     # Architectural Decision Records
│   ├── 001-langgraph.md     # Why LangGraph for orchestration
│   ├── 003-fargate.md       # Why ECS Fargate for Phase 1
│   ├── 004-unified-score.md # Why weighted Unified Score for gating
│   └── 005-supabase.md      # Why Supabase replaces RDS + Qdrant + S3
│
├── rules/                   # 17 CODING STANDARDS (REQUIRED)
│   ├── 00-global-architect.md        # Rule 0: Clean architecture
│   ├── 10-backend-fastapi.md         # Rule 10: FastAPI patterns
│   ├── 20-frontend-nextjs.md         # Rule 20: Next.js standards
│   ├── 30-database-postgres.md       # Rule 30: DB migrations + UUID v7
│   ├── 60-agents.md                  # Rule 60: LangGraph + GraphState
│   ├── 70-security.md                # Rule 70: No hardcoded secrets
│   ├── 80-testing-quality.md         # Rule 80: Test coverage
│   └── ... (rules 00-99)
│
├── specs/                   # TECHNICAL SPECIFICATIONS (Source of Truth)
│   ├── stack.md             # Technology choices
│   ├── database.md          # Supabase PostgreSQL + pgvector
│   ├── api-design.md        # 14 REST endpoints
│   ├── agents/              # 9-agent interface contracts
│   │   ├── 01-ingestion.md
│   │   ├── 05-evaluator.md
│   │   └── ... (agents 1-9)
│   └── ...
│
├── docs/                    # HUMAN-READABLE DOCUMENTATION
│   ├── ARCHITECTURE.md      # System design overview
│   ├── AGENTS.md            # 9-agent loop explained
│   ├── DEPLOYMENT.md        # ECS Fargate process
│   └── ...
│
├── prompts/                 # AI PROMPT TEMPLATES
│   ├── frontend-design-guide.md
│   └── ...
│
├── agents/                  # AI AGENT DEFINITIONS
│   ├── code-reviewer.md     # Behavior rules for code review agent
│   ├── security-auditor.md  # Behavior rules for security agent
│   └── ...
│
├── commands/                # CLI SLASH COMMANDS
│   ├── deploy.md
│   ├── review.md
│   └── ...
│
├── skills/                  # REUSABLE DEVELOPMENT SKILLS
│   ├── create-langgraph-workflow/
│   ├── create-migration/
│   ├── debug-langgraph/
│   └── ... (30+ skills)
│
├── hooks/                   # GIT HOOKS (Pre-commit, post-edit)
│   ├── lint-on-edit.ps1     # Auto-lint on file save
│   └── auto-memory-log.ps1
│
├── scripts/                 # UTILITY SCRIPTS
│   ├── post-edit-check.sh
│   └── post-edit-check.ps1
│
└── settings.json            # Claude Code project config
```

## Quick Navigation

| File | Purpose |
|------|---------|
| **CLAUDE.md** | Master governance + 17 coding rules (START HERE) |
| **PLAN.md** | 8-phase roadmap with team + task assignments |
| **TASK_TRACKER.md** | Who's doing what + status (all 25 people) |
| **adr/** | Why we chose LangGraph, Supabase, Fargate, etc |
| **rules/** | 17 mandatory engineering standards (00–99) |
| **specs/** | Technical deep-dives (frozen contracts) |
| **docs/** | Human explanations of architecture + agents |
| **skills/** | Reusable playbooks for common tasks |

## Key Files to Know

1. **CLAUDE.md** — The authoritative contract (read if unsure about anything)
2. **rules/coding-standards.md** — Quick reference for all 17 rules
3. **specs/agents/** — Interface contracts for each of the 9 agents
4. **PLAN.md** — Your task assignments + phase deadlines

## For AI Assistants

- **Before coding**: Read `CLAUDE.md` section 6 (AI Agent Operational Instructions)
- **Before modifying**: Check relevant `rules/` file (e.g., Rule 60 for LangGraph)
- **For patterns**: See `specs/` for technical source of truth
- **For examples**: Review `skills/` for proven techniques
