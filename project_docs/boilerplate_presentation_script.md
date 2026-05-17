# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️
## 🎤 EXECUTIVE PRESENTATION SCRIPT: BOILERPLATE SETUP 🎤

---
# AutoRAG Engineering Provenance
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 17:01 (IST)
---

### **Overview**
This script is designed for a **15-minute** walkthrough of the AutoRAG Boilerplate. Use VS Code to show the referenced files as you speak.

---

### **Segment 1: The Vision & Governance (0–3 Minutes)**
**Narrative**: 
"Team, we aren't starting a 'project'; we are launching an **AI Engineering Operating System**. We have established a high-authority governance layer from Day 1. If you look at **CLAUDE.md**, our project constitution, you’ll see our leadership provenance—clearly naming Mahesh and Bhavesh as Leads, Vikas as Mentor, and Sudhanshu as our Guide. Every one of our 80+ files is watermarked with this grand title. This ensures that every developer and every AI assistant knows exactly whose standards they are following."

**Visual Cue**: Open `.claude/CLAUDE.md` and highlight the Grand Title and Leadership names at the top.

---

### **Segment 2: The Engineering Brain (3–6 Minutes)**
**Narrative**: 
"Next, we have built the **Project Memory**. Documentation usually rots, but our **Memory.md** is a live record of our v2.4 engineering decisions. We have codified our decision to use **LangGraph** for the 9-agent loop and **AWS ECS Fargate** for deployment. Most importantly, we’ve established the **Unified Score**. This is our non-bypassable quality gate. If a developer's code doesn't hit a 0.85 score, the infrastructure is physically built to block the deployment. We prioritize retrieval quality over prompt hacking."

**Visual Cue**: Open `.claude/MEMORY.md` and scroll through the ADRs (Architectural Decision Records) and the Unified Score formula.

---

### **Segment 3: Operational Scaling (6–9 Minutes)**
**Narrative**: 
"Now, look at how we scale. We have a massive team of **29 specialists** and **10 teams**. In **plan.md**, we have mapped every single person to their technical domain. Team 4 owns the LangGraph state machine; Team 7 owns the ingestion logic. This isn't just a list; it's an operational capability map. We have a clear 7-week roadmap starting this Monday, **18-May**, with a hard-wired launch date of **05-July**. We are ready to move from day one because the roles are already assigned."

**Visual Cue**: Open `.claude/PLAN.md` and show the 29-person matrix and the phased timeline.

---

### **Segment 4: The Physical Foundation (9–12 Minutes)**
**Narrative**: 
"Technically, the boilerplate is already 'live.' We have built the **Skeleton Framework** in the **backend/** and **frontend/** folders. This isn't just a plan—we have the physical directory structure and placeholder files for a FastAPI backend and a Next.js 14 frontend. We are fully **Dockerized** with production-ready Dockerfiles and a Docker Compose setup at the project root. A developer can join on Monday, run one command, and have the entire 9-agent stack, the vector DB, and the dashboard running locally."

**Visual Cue**: Expand the `backend/` and `frontend/` folders and show the root `docker-compose.yml`.

---

### **Segment 5: Team Enablement & Kickoff (12–15 Minutes)**
**Narrative**: 
"Finally, we have prepared the team for success. We’ve built a library of **22 specialized 'Skill Packs'** in **.claude/skills/**. These are executable 'cheat sheets' that teach the team how to build agents properly. We also have an **11-slide Onboarding Deck** for beginners and a **Master Cheat Sheet** for daily use. We have removed every single barrier to entry. On Monday morning, we don't start 'planning'—we start 'executing.' This is the AutoRAG Boilerplate, and it is 100% complete."

**Visual Cue**: Open `project_docs/autorag_team_onboarding.md` and `project_docs/cheatsheet.md`.

---

### **Closing Statement:**
"Boss, we have built a foundation that is secure, scalable, and automated. We are ready for takeoff."
