# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️
## 🚀 ENGINEERING QUICK REFERENCE (CHEAT SHEET) 🚀

---
# AutoRAG Engineering Provenance
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:40 (IST)
---

## ⚡ 1. Daily Commands
| Command | Purpose |
|---|---|
| `/project:standup` | Report your daily progress. |
| `/project:review` | Run AI audit on your current code. |
| `/project:fix-issue` | Let the AI help you debug a specific error. |
| `/project:commit` | Prepare a v2.4-compliant commit message. |
| `/project:deploy` | Push to AWS ECS Fargate (Requires 0.85 score). |

---

## ⚖️ 2. Core Engineering "Laws" (Rules)
- **Rule 30**: Always use **UUID v7** for primary keys.
- **Rule 50**: No hardcoded embeddings; use the `Builder Agent`.
- **Rule 80**: All new nodes **must** have 80% test coverage.
- **Rule 99**: The **Unified Score** is the only source of truth for quality.

---

## 🤖 3. The 9-Agent Roster
1. **Configurator**: Sets up the pipeline.
2. **Ingestion**: Handles document parsing.
3. **Query Rewriter**: Optimizes user questions.
4. **Builder**: Manages vector embeddings.
5. **Compressor**: Fits context into the LLM window.
6. **Evaluator**: Calculates the Unified Score.
7. **Observer**: Real-time logging & monitoring.
8. **Diagnoser**: Explains why a query failed.
9. **Improver**: Suggests specific pipeline fixes.

---

## 🎯 4. Success Checklist
- [ ] Read `.claude/CLAUDE.md` every morning.
- [ ] Check `.claude/PLAN.md` for your weekly task.
- [ ] Find your task's "Skill" in `.claude/skills/`.
- [ ] Run `/project:review` before every commit.
- [ ] Ensure **Unified Score >= 0.85** for production.

---
**Launch Date**: 05-July-2026 | **Support**: Contact Team 10
---
