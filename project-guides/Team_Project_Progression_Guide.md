# Team Project Progression Guide

**Version**: v3.0 | **Updated**: 29-May-2026  
**For**: All 25 team members  
**Time to read**: 15 minutes

---

## 🎯 What Is This Document?

This is your **single reference** for understanding:
- ✅ What are we building?
- ✅ Where are we right now?
- ✅ What happens next?
- ✅ What's YOUR role?
- ✅ Where to find more details?

**Think of this as a map.** Other documents are the detailed guidebooks for each region.

---

## 📖 Quick Reading Guide

**If you have 5 minutes:**
→ Read sections: "What We're Building" + "Where Are We Now?"

**If you have 15 minutes:**
→ Read sections: "What We're Building" + "Where Are We Now?" + "Phase Structure" + "Your Role"

**If you have 30 minutes:**
→ Read the entire guide

---

## 🎤 For Team Presentations (15-20 minutes)

**Use this structure to present to your team:**

1. **Why AutoRAG?** (2 min) — Show the problem vs. solution
2. **Project Vision** (2 min) — What we're building
3. **Architecture Overview** (3 min) — Show the data flow diagram
4. **Current Status** (2 min) — Show the phase roadmap visual
5. **Team Structure** (3 min) — Show team map, point out Wave 1 vs. 2 vs. 3
6. **Success Metrics** (2 min) — What success looks like in each phase
7. **Blockers & Timeline** (2 min) — Show what's blocking Phase D, June 1st date
8. **Q&A** (2 min) — Answer questions
9. **Next Steps** (1 min) — Direct people to TASK_TRACKER.md

**Tip:** Use the diagrams in this document for visual impact. They work great on slides.

---

## 🏗️ What We're Building

**AutoRAG Architect** = A smart system that builds and improves RAG pipelines (Retrieval-Augmented Generation) automatically.

**In plain English:**
- Users upload documents → system chunks and indexes them
- Users ask questions → system retrieves best answers from documents
- System evaluates answers → if quality drops, it automatically tries to fix it
- System deploys safe versions to production

**Why it matters:** Saves weeks of manual hyperparameter tuning. Pipelines improve themselves.

**Key stat:** 9-agent autonomous loop that orchestrates the entire process with human approval gates.

---

## ❓ Why AutoRAG? (The Problem We're Solving)

### Current Problem

```
❌ Manual RAG Tuning
   - Weeks of hyperparameter tweaking
   - Inconsistent evaluation
   - Slow production improvements
   - High operational overhead
```

### AutoRAG Solution

```
✅ Autonomous Self-Improving Pipelines
   - Automatic optimization (reduces weeks → days)
   - Consistent 3-layer evaluation
   - Human-in-the-loop approval gates
   - Continuous improvement with safety guardrails
```

**Impact:** Your RAG pipelines get smarter every time they run.

---

## 📊 Where Are We Right Now?

### Project is 57% Complete

| Phase | Status | Completion |
|-------|--------|-----------|
| Phase A — Architecture | ✅ Complete | 100% |
| Phase B — Foundation | ✅ Complete | 100% |
| **Phase C — Platform Setup** | 🟡 In Progress | **90%** |
| Phase D — Core Implementation | ⏳ Queued (starts 1-Jun) | 0% |
| Phase E — Integration & Testing | ⏳ Not Started | 0% |
| Phase F — Production Ready | ⏳ Not Started | 0% |

### Project Journey (Visual Roadmap)

```
┌────────────────────────────────────────────────────────────────┐
│                      AUTORAG ARCHITECT                         │
│                    6-PHASE PROJECT ROADMAP                     │
└────────────────────────────────────────────────────────────────┘

    Phase A                  Phase B                Phase C
  ✅ COMPLETE              ✅ COMPLETE            🟡 90% DONE
  Architecture &           Governance &          Platform Setup
  Design                   Rules                 & Team Ready
      │                        │                      │
      └────────────────────────┴──────────────────────┘
                                 │
                      (3 blockers clearing)
                                 │
                    Phase D ──────┴──────→ Phase E ──→ Phase F
                    ⏳ QUEUED          ⏳ QUEUED     ⏳ QUEUED
                    Core Impl.        Integration  Production
                    (1-Jun-2026)      & Testing    & Launch
                    (8 weeks)         (4 weeks)    (2 weeks)

┌─────────────────────────────────────────────────────────────────┐
│ YOU ARE HERE:                                                   │
│ Phase C ending → Phase D begins June 1st (12 Wave 1 people)    │
└─────────────────────────────────────────────────────────────────┘
```

### Phase C Status (Current)

**✅ Completed:**
- Docker environment set up
- Supabase database configured
- Redis + Prometheus + Grafana ready
- Team structure finalized (25 people, 10 teams)
- Governance documents frozen

**🔴 Blockers (must fix before Phase D starts):**
- C-8: Generate AI API keys (Gemini, KiMi, Cohere)
- C-9: Populate frontend .env file
- P3-2: Test database migrations (Alembic)

**Timeline:** Blockers clear by 1-Jun-2026 → Phase D begins

---

## 🏗️ Architecture at a Glance

**How data flows through the system:**

```
┌──────────────────────────────────────────────────────────┐
│                    USER INTERACTS                        │
│            (Web Dashboard / VS Code Extension)           │
└─────────────────────────┬────────────────────────────────┘
                          │
                    ┌─────▼─────┐
                    │  Frontend  │
                    │  (Next.js) │
                    └─────┬─────┘
                          │
                    ┌─────▼──────────┐
                    │  REST API      │
                    │  (FastAPI)     │
                    └─────┬──────────┘
                          │
          ┌───────────────▼───────────────┐
          │   LangGraph Orchestration     │
          │   (9-Agent Loop)              │
          │ ┌─────┬─────┬─────┬─────┐   │
          │ │  1. │  2. │  3. │...  │   │
          │ │Ingest Rewrite Builder 9 Agents
          │ └─────┴─────┴─────┴─────┘   │
          └───────────────┬───────────────┘
                          │
          ┌───────────────┼───────────────┐
          │               │               │
    ┌─────▼─────┐  ┌─────▼──────┐  ┌────▼─────┐
    │ Supabase  │  │  pgvector  │  │   AI     │
    │PostgreSQL │  │ (Embeddings)│  │Providers │
    │(Metadata) │  │   Storage  │  │(Gemini,  │
    └───────────┘  └────────────┘  │ KiMi...)  │
                                    └──────────┘

Result: Safe, approved pipeline deployed to production
```

### What Each Phase Does

| Phase | What Happens | Who Works | When |
|-------|--------------|-----------|------|
| **A** | Design the system | 3 architects | ✅ Done |
| **B** | Create rules & docs | 5 governance leads | ✅ Done |
| **C** | Set up servers, databases, tools | 4 teams (Team 1, 2, 5, 10) | 🟡 90% done |
| **D** | Build 9-agent orchestration | 12 people (Wave 1 teams) | ⏳ Starts 1-Jun |
| **E** | Test & integrate | 6 additional teams | ⏳ After Phase D |
| **F** | Production deployment | All teams | ⏳ Final phase |

---

## 👥 Team Structure & Waves

### The 25-Person Team Map

```
┌─────────────────────────────────────────────────────────────┐
│                   AUTORAG TEAM STRUCTURE                    │
│                    25 People, 10 Teams                      │
└─────────────────────────────────────────────────────────────┘

🚀 WAVE 1 (Start 01-Jun-2026)
├─ Team 1: Backend Core
│  ├─ Rajnish Maurya
│  ├─ Ashish Singh
│  └─ Santosh Kumar Biswal
├─ Team 2: Auth & Security
│  ├─ Rajesh S
│  └─ Vanishree
├─ Team 5: LangGraph & Orchestration
│  ├─ Vishal Prasad
│  ├─ Vikash Kumar
│  └─ Mandar Aarondekar
└─ Team 10: DevOps & Platform
   ├─ Bhavesh Patel
   ├─ Saurabh Kumar
   └─ Mukesh Kumar

⏳ WAVE 1.5 (Early visibility)
└─ Team 6: Retrieval System
   ├─ Mrityunjay
   ├─ Dorababu
   └─ Kaushlendra Kumar Gupta

⏳ WAVE 2 (After Phase D)
├─ Team 3: Frontend Dashboard
│  ├─ Ranjith Kumar V
│  ├─ Vansh
│  └─ Aditya Boyapati
└─ Team 7: Evaluation & Quality
   └─ (Team leads TBD)

⏳ WAVE 3 (After Phase E)
├─ Team 4: Experiment Pipelines
│  ├─ Manju Yadav
│  └─ Mandeep Sharma
├─ Team 8: Human-in-the-Loop & Deployment
│  ├─ Raj K
│  └─ Prdeepskumar3
└─ Team 9: Observability
   ├─ Mayuesh
   └─ Abhinit Binod

📍 LEADERSHIP
├─ Project Lead: Mahesh Kumar
└─ Technical Lead: Bhavesh Patel
```

**Your task:** Find your name → Locate your team → Find your team's tasks in TASK_TRACKER.md

---

## 🎯 Success Metrics (What We're Aiming For)

### Phase D Success Criteria

```
✅ 9-Agent Loop Operational
   - All agents functional and communicating
   - GraphState properly managing workflow
   - Retry logic working

✅ Document Ingestion Working
   - Upload → Chunk → Embed → Index
   - Supabase Vector populated with embeddings

✅ Query Answering Works
   - Retrieve relevant chunks
   - Generate answers from context
   - Latency < 3 seconds

✅ Evaluation Scores Accurate
   - Unified Score calculated correctly
   - RAGAS metrics tracked
   - Quality gates enforced
```

### Phase E Success Criteria

```
✅ End-to-End Testing Passes
   - Full 9-agent loop tested
   - Edge cases handled
   - Failure recovery working

✅ Performance Targets Met
   - p95 latency < 3 seconds
   - Throughput > 10 queries/sec
   - Cost < $0.05/query
```

### Phase F Success Criteria

```
✅ Production Deployment Complete
   - ECS Fargate running
   - Blue-green deployment working
   - Auto-rollback functional

✅ Monitoring & Observability Active
   - Prometheus metrics collected
   - Grafana dashboards live
   - Alerting configured
   - Sentry tracking errors

✅ Go Live
   - First customer RAG pipeline deployed
   - System self-improving in production
   - Team on standby for issues
```

---

## 🚀 What Happens Next (Phase D Preview)

### Phase D = Core Implementation (40+ tasks)

**What gets built:**
1. FastAPI backend shell (REST API)
2. Database schema & migrations
3. LangGraph state machine (the 9-agent brain)
4. Ingestion pipeline (upload documents)
5. Retrieval system (search & rank)
6. Evaluator (score quality)
7. Diagnoser (find problems)
8. Improver (suggest fixes)
9. Deployer (push to production)

**Timeline:** June 1 - July 31 (8 weeks)

**Key blockers before start:**
- [ ] API keys generated
- [ ] Database tested
- [ ] Docker stack working
- [ ] Starter kits distributed

---

## 📂 Where to Find Detailed Information

### For Different Questions

**"What's the overall vision?"**
→ Read: [README.md](../README.md) § Project Overview

**"How do I get started as a new team member?"**
→ Read: [ONBOARDING.md](./ONBOARDING.md) (Day 1 checklist included)

**"Where's my specific task?"**
→ Check: `.claude/TASK_TRACKER.md` (unified execution board for all 25 people)

**"What are the old task IDs (P3-2, P6-1) mapping to new Phase names?"**
→ Read: `.claude/NAMING_REFERENCE.md`

**"What's the architecture of the 9-agent system?"**
→ Read: [README.md](../README.md) § Architecture

**"What tools do I need for code quality?"**
→ Read: [Code_Quality_Standards_Guide.md](./Code_Quality_Standards_Guide.md)

**"What's the complete project structure?"**
→ Read: [PROJECT_TREE.md](./PROJECT_TREE.md) (every folder explained)

**"What's the full infrastructure setup?"**
→ Read: [AutoRAG_Complete_Infrastructure_Setup_Guide.md](./AutoRAG_Complete_Infrastructure_Setup_Guide.md) (25 sections)

---

## 📋 File Reference Map

| File | Location | What It Contains | Read When |
|------|----------|------------------|-----------|
| **README.md** | Root folder | Project vision, setup, architecture | First time joining |
| **ONBOARDING.md** | project-guides/ | Day 1 checklist, phase structure, tasks | New team member |
| **TASK_TRACKER.md** | `.claude/` | All 25 tasks, status, assignments | Find YOUR task |
| **NAMING_REFERENCE.md** | `.claude/` | Old P-numbers → new Phase names | See task mapping |
| **CLAUDE.md** | `.claude/` | Engineering rules (17 rules) | Before coding |
| **PROJECT_TREE.md** | project-guides/ | Every folder & file explained | Navigate codebase |
| **Code_Quality_Standards_Guide.md** | project-guides/ | Linting, type checking, pre-commit | Set up dev tools |
| **AutoRAG_Complete_Infrastructure_Setup_Guide.md** | project-guides/ | Full AWS/Docker/CI-CD setup | Infrastructure questions |

---

## ✅ Quick Action Checklist

**Before June 1st (Phase D starts):**

- [ ] Read this document (15 min)
- [ ] Read [ONBOARDING.md](./ONBOARDING.md) § "Your First Day" (10 min)
- [ ] Clone the repo
- [ ] Run `docker compose up -d` to start local services
- [ ] Check [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) for YOUR task
- [ ] If you're Wave 1: Download your team's Starter Kit

**After June 1st:**

- [ ] Check daily standup for blockers
- [ ] Update [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) with progress
- [ ] Follow your team's Starter Kit acceptance criteria
- [ ] Ask questions in #autorag-questions Slack channel

---

## 🎯 Critical Blockers (Blocking Phase D Entry)

**These MUST be resolved before we start Phase D:**

| Blocker | Owner | Status | Fix |
|---------|-------|--------|-----|
| C-8: API keys not generated | Mahesh/Bhavesh | 🔴 Critical | Generate Gemini, KiMi, Cohere keys |
| C-9: Frontend .env empty | Frontend lead | 🔴 Critical | Populate NEXT_PUBLIC_SUPABASE_ANON_KEY |
| P3-2: Alembic not tested | Team 1 | 🔴 Critical | Test migration up/down cycle |

**Once these 3 are resolved → Phase D officially starts**

---

## 💡 Key Concepts

### GraphState
The "shared memory" for all 9 agents. Every agent reads from it, writes to it, but owns specific fields (no overwriting each other's work).

📖 Read: `.claude/specs/agents/README.md`

### Unified Score
Quality metric (0-1 scale). Decides if system is good enough to deploy.
- >= 0.85 = Deploy automatically
- 0.70-0.84 = Need human approval
- < 0.70 = Retry with improvements

### LangGraph
The orchestration framework. Think of it as a state machine that routes work between the 9 agents.

### TASK_TRACKER.md
Single source of truth. All 25 people find their task here. Replaces old scattered task files.

---

## 🆘 Getting Help

**Question about your task?**
→ Check: [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) (your task + acceptance criteria)

**Question about the codebase?**
→ Check: [PROJECT_TREE.md](./PROJECT_TREE.md) (every folder explained)

**Question about how to code?**
→ Check: [Code_Quality_Standards_Guide.md](./Code_Quality_Standards_Guide.md) or `.claude/rules/`

**Question about setup?**
→ Check: [ONBOARDING.md](./ONBOARDING.md) § Day 1 Checklist

**Still stuck?**
→ Post in #autorag-questions on Slack or ask your team lead

---

## 📞 Getting Help

| Situation | Contact |
|-----------|---------|
| **Question about your task** | Ask your team lead (see [TASK_TRACKER.md](../.claude/TASK_TRACKER.md)) |
| **Project-wide question** | Post in #autorag-questions Slack channel |
| **Urgent blocker** | Contact Mahesh Kumar or Bhavesh Patel |
| **Technical architecture question** | Ask Vishal Prasad (Team 5 lead) |
| **Infrastructure issue** | Ask Bhavesh Patel (Team 10 lead) |

---

## 🎓 Next Steps (In Priority Order)

1. **Read this file** (you're doing it!) ✅
2. **Read [ONBOARDING.md](./ONBOARDING.md)** — Get the detailed workflow
3. **Find your task in [TASK_TRACKER.md](../.claude/TASK_TRACKER.md)** — Know what you're building
4. **Read [README.md](../README.md)** — Understand the architecture
5. **Set up your environment** — Run `docker compose up -d`
6. **Download your Starter Kit** — Team-specific acceptance criteria
7. **Attend kickoff meeting** — June 1st (Wave 1 teams only)

---

## 📅 Important Dates

| Date | Event | Who |
|------|-------|-----|
| **29-May-2026** | This document released | All teams |
| **30-May-2026** | Phase C blockers due | Mahesh/Bhavesh |
| **31-May-2026** | Infrastructure validation | Team 10 |
| **1-Jun-2026** | Phase D kickoff meeting | Wave 1 teams (12 people) |
| **1-Jun-2026** | Core implementation begins | Wave 1 teams |

---

## 🔒 Important Rules Before You Code

**Read these FIRST:**

1. **Rule 00** (Global Architecture) — Keep code modular
2. **Rule 60** (Agents) — GraphState is the only shared memory
3. **Rule 70** (Security) — No hardcoded secrets
4. **Rule 80** (Testing) — Write tests for critical logic

📖 Full rules: `.claude/rules/coding-standards.md`

---

## ❓ FAQ

**Q: When do I start?**
A: Wave 1 teams start June 1st (if blockers are resolved). Check [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) for your wave.

**Q: What if I don't know my task?**
A: Search for your name in [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) or ask your team lead.

**Q: How do I know what to build?**
A: Find your task in [TASK_TRACKER.md](../.claude/TASK_TRACKER.md) → acceptance criteria → starter kit.

**Q: Can I start before June 1st?**
A: No. Phase C blockers must be cleared first.

**Q: Who do I ask questions?**
A: Your team lead first, then Mahesh/Bhavesh if urgent.

**Q: What if we miss the June 1st date?**
A: We shift all downstream dates. Safety always > speed.

---

## 📌 TL;DR (Too Long; Didn't Read)

- **Project:** 9-agent autonomous RAG system
- **Status:** Phase C (90% done) → Phase D (starts 1-Jun)
- **Your job:** Find your task in [TASK_TRACKER.md](../.claude/TASK_TRACKER.md)
- **Next:** Read [ONBOARDING.md](./ONBOARDING.md), set up docker, wait for kickoff
- **Blockers:** API keys + database testing must finish by 1-Jun

---

**Last updated:** 29-May-2026  
**Next review:** 1-Jun-2026 (Phase D kickoff)

For questions: Post in #autorag-questions or ask your team lead
