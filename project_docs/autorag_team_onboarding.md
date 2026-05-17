# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️
## 🚀 BEGINNER'S GUIDE TO OUR ENGINEERING SYSTEM 🚀

---
# AutoRAG Engineering Provenance
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:35 (IST)
---

## 🏗️ Slide 1: Welcome to the Command Center!
**What is this folder?**
Think of the `.claude/` folder as the **Operating System** for our project. It contains all the instructions, rules, and "cheat sheets" that help us (and our AI assistants) build AutoRAG perfectly.

**Why do we need it?**
- To keep all 29 people working the same way.
- To make sure we never skip a quality check.
- To help you finish your tasks faster using "Skills."

---

## 🔄 Slide 2: How the 9-Agent Loop Works
**AutoRAG is NOT a normal chatbot.** It is a self-improving AI system.

**The Closed-Loop Flow:**
1. **Ingestion Agent**: Reads and chunks documents.
2. **Query Rewriter Agent**: Improves user questions.
3. **Builder Agent**: Retrieves and ranks context.
4. **Context Compressor Agent**: Reduces token waste.
5. **Evaluator Agent**: Calculates the Unified Score.
6. **Observer Agent**: Watches production performance.
7. **Diagnoser Agent**: Finds the root cause of failures.
8. **Improver Agent**: Generates better pipeline variants.
9. **Deployer Agent**: Safely deploys the winner.

**Key Concept**: The system continuously **evaluates → diagnoses → improves → redeploys**.

**Orchestration Engine**: **LangGraph** controls how agents communicate, retry, checkpoint, and recover from failures.

---

## 📚 Slide 3: `.claude/docs/` — The Knowledge Base
**Simple Meaning**: The "Brain" of the project.

**What's inside?**
- **PRD.md**: What the product should actually do.
- **ARCHITECTURE.md**: How the agents and databases fit together.
- **DB_SCHEMA.md**: Our data organization.

**When to use it?**
If you are confused about "what are we building?" or "how the data flows?", check this folder first.

---

## ⚖️ Slide 4: `.claude/rules/` — The Technical Rulebook
**Simple Meaning**: The "Laws" of the project.

**What's inside?**
- **Numbered Rules (10-90)**: Specific rules for Python, DBs, and Security.
- **Example**: Rule 30 says "Always use UUID v7 for IDs."

**When to use it?**
These rules are **non-negotiable**. Your AI assistant will check these rules to make sure your code meets the v2.4 engineering standard.

---

## 🛠️ Slide 5: `.claude/skills/` — The Playbooks
**Simple Meaning**: The "Step-by-Step Cheat Sheets."

**What's inside?**
- Multiple reusable "Skill Packs."
- Each pack has a **SKILL.md** that tells you exactly how to do a specific task (e.g., "How to create a new Agent node").

**When to use it?**
Before you start any task, find the matching skill. It gives you the **best patterns** so you don't have to start from scratch.

---

## 🚦 Slide 6: Unified Score = The Deployment Gate
**Why it matters**: In AutoRAG, we don't deploy based on "gut feeling."

**The Rule:**
- **Score >= 0.85**: ✅ Safe to Deploy.
- **Score < 0.85**: ❌ Deployment Blocked.

**What it prevents:**
- Hallucinations and fabrication.
- Poor retrieval and slow response times.
- Unstable or expensive pipelines.

---

## 🤖 Slide 7: `.claude/agents/` — Your Digital Reviewers
**Simple Meaning**: Your "Automated Code Auditors."

**What's inside?**
- Instructions for AI personalities like the **Code Reviewer** and **Security Auditor**.

**What do they do?**
When you finish a task, these AI agents "wake up" and check your work. They find bugs and security risks before a human Lead even looks at your code!

---

## ⚡ Slide 8: `.claude/commands/` — The Automation
**Simple Meaning**: "Quick Shortcuts."

**What's inside?**
- Shortcuts like `/project:standup` or `/project:deploy`.

**Why use them?**
Instead of typing complex commands, use one shortcut. It handles testing, security scans, and status reports for you.

---

## 📜 Slide 9: `.claude/CLAUDE.md` — The Constitution
**Simple Meaning**: The "Source of Truth."

**What's inside?**
- The high-level identity of the project and links to everything else.

**Your First Step**:
Every time you start your day, read `.claude/CLAUDE.md`. It is the single source of truth for the entire 9-agent loop.

---

## 🧠 Slide 10: How to Work With AI Assistants
To get the best results, you must provide context.

**Bad Prompt**: *"Create some AI code for me."*
**Good Prompt**: *"Use the **create-agent skill** and follow **Rule 30** to create a LangGraph Evaluator node."*

**Best Practice**:
Always mention the **Skill**, the **Rule**, and the **Architectural Component** you are working on.

---

## 🎯 Slide 11: How to Succeed (Starting 18-May)
1. **Follow the Roadmap**: Check `.claude/PLAN.md` for your specific weekly task.
2. **Use the Skills**: Never build a node without checking `.claude/skills/`.
3. **Respect the Score**: If the Unified Score is below 0.85, the task is NOT done.
4. **Prompt with Precision**: Reference rules and skills in every AI interaction.

---
# Let's Build the Future of RAG!
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
---
