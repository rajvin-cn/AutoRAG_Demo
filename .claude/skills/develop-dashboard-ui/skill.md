# 🛡️ AutoRAG ARCHITECT: 9-AGENT LOOP 🛡️
## 🚀 v2.4 ENGINEERING SYSTEM 🚀

---
# AutoRAG Engineering Provenance
**Project Leads**: Mahesh Kumar, Bhavesh Patel
**Project Mentor**: Vikas Kumar
**Project Guide**: Sudhanshu Kumar, Euron Consulting
**Status**: v2.4 SOT Aligned | **Updated**: 16-May-2026 18:01 (IST)
---

# Skill: Develop Dashboard & Configurator UI

## Purpose
Build the **Next.js 14** frontend for the AutoRAG platform, following the **Glassmorphism Design System (Rule 25)** and implementing the visual requirements for the Configurator Wizard and Agent Monitoring.

## 📐 Functional UI Requirements (Internal Reference)
*Note: Visual mockups are proprietary. Refer to the Architecture DOCX for visual guidance.*

### 1. Data Source Configurator
- **Requirement**: A grid-based selection interface for data ingestion.
- **Connectors**:
    - File Upload (PDF, DOCX, TXT)
    - Cloud Storage (S3, GCS, Azure Blob)
    - Web (URL crawling)
    - Structured (Database, HTTP API)

### 2. Query Processing Wizard
- **Requirement**: A configuration panel for the Query Rewriter Agent.
- **Techniques to Implement**:
    - Query Rewriting (Semantic paraphrase)
    - HyDE (Hypothetical document embeddings)
    - Multi-query expansion (Sentence-based splitting)
    - Query decomposition (Sub-query emission)
    - Step-back prompting (Abstraction queries)
    - Entity/Intent extraction & Keyword augmentation.

### 3. The 17-Stage Pipeline Visualizer
- **Requirement**: A vertical sidebar tracking the "Life of a Query."
- **Execution Flow**: 
    - **Data**: Ingestion -> Chunking -> Embedding -> Vector Store.
    - **Loop**: Query Processing -> Retrieval -> Context Compression -> Reranking -> Generation -> Routing -> Memory -> Evaluation.
    - **Ops**: Observability -> Guardrails -> Human-in-the-loop -> Review.
- **Feedback**: Must show real-time status (Pending/Running/Complete/Failed) for each stage.

### 4. Use-Case Template Library
- **Requirement**: A selection of pre-configured pipeline archetypes.
- **Templates**:
    - **FAQ Chatbot**: Beginner-level, cost-optimized.
    - **Documentation Q&A**: Intermediate, high-accuracy (Hybrid + Rerank).
    - **Code Assistant**: Intermediate, code-aware chunking (Claude-optimized).

---

## 🛠️ Implementation Rules
1. **Rule 25 Compliance**: Use semi-transparent backgrounds (`backdrop-blur-md`), subtle borders, and harmonious gradients.
2. **Real-time Updates**: Use WebSockets or Server-Sent Events (SSE) to update the 17-stage sidebar as agents progress.
3. **Stateless UI**: Ensure the frontend reflects the `GraphState` provided by the LangGraph backend.
4. **Consistency**: Icons and terminology must match the 9-agent roster defined in `CLAUDE.md`.

---

## 🚦 Verification Gate
- [ ] Sidebar stages match the 9-agent backend flow perfectly.
- [ ] Glassmorphism aesthetic is applied to all cards and modals.
- [ ] Template selection correctly updates the pipeline configuration state.

---
**Primary Owner**: Team 9 (Dashboard & Integration)
**Support**: Team 1 (Design Standards)
