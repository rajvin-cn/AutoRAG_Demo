# AutoRAG Architect — End-User Guide

*File created by Mahesh Kumar, Project Lead.*

**Version**: v1.0 (MVP) | **Audience**: AI/Data/ML Engineers, Business Analysts | **Status**: Complete Draft

> **Updated 01-Aug-2026** — two platform-wide additions reflected throughout this guide:
> (1) an **ⓘ tooltip convention** — every domain-specific term across the platform (Unified
> Score, Recall@5, Batch Run, and dozens more) now has a hover explanation, so you rarely need
> to leave a screen to look something up; see [Chapter 4](#chapter-4-understanding-the-interface).
> (2) an **AI
> Insights panel** — first added to five pages, then extended over the same EPIC-09 redesign pass
> to 11 screens as of 02-Aug-2026: Observer, Diagnoser, Improver, Evaluation Results, Evaluation
> Dashboard, Deployment Center, Pipeline Evolution, Experiments, Audit Logs, Dashboard, and Query
> Playground — that turns the page's own numbers into a plain-language Summary, Key Findings, and
> Recommendations, plus one Next Best Action. It is entirely rule-based (no model call, no external
> data) — see the callout in each relevant chapter below (this guide's walkthrough covers the
> panel explicitly on six of the eleven: Observer, Diagnoser, Improver, Evaluation Results,
> Evolution History, and Deploy).
>
> **Updated 07-Aug-2026** — the RAGAS **LLM Judge** now runs on its own provider chain, independent
> of Generation's, with a fix ensuring it always grades against the same context Generation
> actually used (previously a truncated preview). See [Chapter 14](#chapter-14-read-the-evaluation-results)'s
> new "Who Scored This Run" section.

---

## Table of Contents

- [How to Use This Guide](#how-to-use-this-guide)
- [Chapter 1: Introducing AutoRAG Architect](#chapter-1-introducing-autorag-architect)
- [AutoRAG Workflow at a Glance](#autorag-workflow-at-a-glance)
- [Chapter 2: Getting Started](#chapter-2-getting-started)
- [Chapter 3: The Dashboard](#chapter-3-the-dashboard)
- [Chapter 4: Understanding the Interface](#chapter-4-understanding-the-interface)
- [Chapter 5: Terminology](#chapter-5-terminology)
- [Part 2 — Build Knowledge](#part-2--build-knowledge)
  - [Chapter 6: Create a Knowledge Base](#chapter-6-create-a-knowledge-base)
  - [Chapter 7: Upload and Process a Document](#chapter-7-upload-and-process-a-document)
- [Part 3 — Build Pipeline](#part-3--build-pipeline)
  - [Chapter 8: Configure a Retrieval Pipeline](#chapter-8-configure-a-retrieval-pipeline)
  - [Chapter 9: Review Pipeline History](#chapter-9-review-pipeline-history)
- [Part 4 — Validate](#part-4--validate)
  - [Chapter 10: Test with Real Questions](#chapter-10-test-with-real-questions)
  - [Chapter 11: Explore Answers in the Query Playground](#chapter-11-explore-answers-in-the-query-playground)
  - [Chapter 12: Import a Golden Dataset](#chapter-12-import-a-golden-dataset)
  - [Chapter 13: Run an Evaluation](#chapter-13-run-an-evaluation)
  - [Chapter 14: Read the Evaluation Results](#chapter-14-read-the-evaluation-results)
  - [Chapter 15: Compare Pipelines with Experiments](#chapter-15-compare-pipelines-with-experiments)
- [Part 5 — Improve](#part-5--improve)
  - [Chapter 16: Understand Why a Pipeline Underperforms](#chapter-16-understand-why-a-pipeline-underperforms)
  - [Chapter 17: Apply an Improvement](#chapter-17-apply-an-improvement)
  - [Chapter 18: Review Evolution History](#chapter-18-review-evolution-history)
- [Part 6 — Production](#part-6--production)
  - [Chapter 19: Deploy a Pipeline](#chapter-19-deploy-a-pipeline)
  - [Chapter 20: Review Audit Logs](#chapter-20-review-audit-logs)
  - [Chapter 21: Monitor a Live Pipeline](#chapter-21-monitor-a-live-pipeline)
  - [Chapter 22: Check System Health](#chapter-22-check-system-health)
  - [Chapter 23: Configure Settings](#chapter-23-configure-settings)
  - [Chapter 24: Find Help and Documentation](#chapter-24-find-help-and-documentation)
  - [Chapter 25: Troubleshooting](#chapter-25-troubleshooting)
- [Appendix A: Navigation Reference](#appendix-a-navigation-reference)
- [Appendix B: Understanding the Autonomous Improvement Loop](#appendix-b-understanding-the-autonomous-improvement-loop)

---

## How to Use This Guide

This guide follows a single, continuous scenario using the *Attention Is All You Need* research
paper and its accompanying Golden Dataset. Every chapter builds on the one before it, so work
through them in order the first time — after that, use the Table of Contents above to jump
straight to whatever screen you need a refresher on.

Every chapter answers three questions, using up to six consistent sections:

| Section | Answers |
|---|---|
| Objective | Why you're performing this task |
| Procedure | Step-by-step instructions, each with an expected result |
| Decision Point | Guidance for choosing between options, when a step has more than one valid answer |
| Why This Matters | How this task affects pipeline quality or your later results |
| Expected Outcome | What success looks like |
| Validation Checklist | How to verify your work before moving on |

You do not need your own documents to follow along — everything works identically in the
Demo Workspace or a workspace of your own.

[⬆ Back to Top](#table-of-contents)

---

# Chapter 1: Introducing AutoRAG Architect

### Objective

Before clicking anything, understand what problem AutoRAG solves and how it solves it — this
context makes every later screen make sense on sight instead of by trial and error.

### What Problem It Solves

A RAG (Retrieval-Augmented Generation) pipeline answers questions by retrieving relevant text
from your documents and passing it to a language model to generate a grounded answer. Getting
one working is easy. Getting one that retrieves the *right* passages, doesn't hallucinate, and
stays reliable in production is not — it normally takes weeks of manual tuning.

AutoRAG Architect automates that tuning loop: it builds your pipeline, evaluates it against real
questions, diagnoses why it underperforms, improves it, and deploys it — with human approval
required wherever the stakes call for it.

### Who Should Use This Guide

| If you are... | You'll use AutoRAG to... |
|---|---|
| An AI/ML Engineer | Configure retrieval strategies, run evaluations, and interpret RAGAS metrics |
| A Data Engineer | Manage document ingestion, chunking, and Knowledge Base organization |
| A Business Analyst | Review evaluation results and approve deployments through the [Deployment Center](#chapter-19-deploy-a-pipeline) |

### Typical Workflow

Whether you're exploring the Demo Workspace or working in your own, the path is the same:

1. Create a Knowledge Base and upload documents
2. Build a retrieval pipeline
3. Test it with real questions
4. Run a formal evaluation against a golden dataset
5. Improve the pipeline if the evaluation flags a weakness
6. Deploy it
7. Monitor it in production

This guide walks through all seven steps once, using the Attention paper throughout, so you
finish having actually done the workflow — not just read about it. See the full picture on the
[Workflow at a Glance](#autorag-workflow-at-a-glance) page right after this chapter.

### Core Concepts

You'll see these two terms constantly. They sound similar but answer different questions — keep
them separate and the rest of the guide will make sense. (Full glossary of every other term in
[Chapter 5: Terminology](#chapter-5-terminology).)

**Unified Score** — one number, from 0 to 1, that answers: *"Overall, how good is this
pipeline?"* It's a weighted blend of five things: how much of the right information it finds
(Recall), how good its answers are (Quality), how grounded those answers are in your documents
(Faithfulness), how fast it responds (Latency), and how much it costs to run (Cost). You don't
need to calculate this yourself — AutoRAG shows it to you on every pipeline.

**Faithfulness** — a separate number, also 0 to 1, that answers just one question: *"Is this
pipeline making things up?"* A pipeline can have a great Unified Score and still fail this check
if it occasionally invents facts that aren't in your documents.

**Why keep them separate?** Because a high overall score should never excuse a pipeline that
hallucinates. AutoRAG checks both independently before allowing a deployment:

```mermaid
flowchart TB
    E[Pipeline Evaluation] --> U["Unified Score\n(overall quality)"]
    E --> F["Faithfulness\n(is it making things up?)"]
    U --> D{Deployment Decision}
    F --> D
```

In plain terms: **a deployment is approved only if both checks pass.** A good Unified Score
alone is never enough.

| Unified Score | Faithfulness | What happens |
|---|---|---|
| 0.85 or higher | Passes | Deploys automatically — no one needs to review it |
| 0.70 – 0.84 | Passes | A person has to approve it before it goes live |
| Below 0.70 | (doesn't matter) | Blocked — AutoRAG tries to improve it automatically |
| (doesn't matter) | Fails | Blocked — this rule can't be overridden, even by a great score |

That last row is the important one: a pipeline that scores well overall but invents facts must
never reach your users. You'll see this exact decision made for real in
[Chapter 14](#chapter-14-read-the-evaluation-results) and [Chapter 19](#chapter-19-deploy-a-pipeline).

### The 9-Agent Lifecycle

You don't need to memorize this — it's here so that when you see an agent's name on screen later
(in the [Observer Dashboard](#chapter-21-monitor-a-live-pipeline) or
[Diagnoser page](#chapter-16-understand-why-a-pipeline-underperforms), for example), you already
know what it does.

Think of it as an assembly line with nine stations. Each one hands off to the next:

```mermaid
flowchart LR
    A[Ingestion] --> B[Query Rewriter]
    B --> C[Builder]
    C --> D[Context Compressor]
    D --> E[Evaluator]
    E -->|"Score at least 0.85, Faithfulness at least 0.70"| F[Deployer]
    E -->|"Score 0.70 to 0.84, Faithfulness at least 0.70"| G[Human Approval]
    G --> F
    E -->|"Score below 0.70, or Faithfulness below 0.70 -- up to 3 retries"| H[Observer]
    H --> I[Diagnoser]
    I --> J[Improver]
    J --> A
```

| # | Agent | What it does, in plain terms |
|---|---|---|
| 1 | Ingestion | Reads your uploaded documents, removes personal information, and splits them into small, searchable pieces |
| 2 | Query Rewriter | If a question is vague ("tell me about it"), rewrites it to be clearer before searching |
| 3 | Builder | Turns each piece of text into a form the system can search by meaning, not just keywords |
| 4 | Context Compressor | Trims down what it found so it fits within the AI model's limits |
| 5 | Evaluator | Grades the pipeline's answers — this is where the Unified Score and Faithfulness come from |
| 6 | Observer | Keeps an eye on live pipelines, watching for slow responses, rising cost, or dropping quality |
| 7 | Diagnoser | When something's wrong, figures out *why* (one of six known failure patterns) |
| 8 | Improver | Suggests a specific fix based on what the Diagnoser found |
| 9 | Deployer | Rolls the improved pipeline out safely, and automatically undoes it if something breaks |

Agents 6 through 9 work as a team: if a pipeline isn't good enough to deploy, they diagnose the
problem, propose a fix, and send it back to step 1 to try again — automatically, up to three
times, before asking a person to step in. You'll walk through this loop yourself in
[Part 5 — Improve](#part-5--improve).

### Next Step

Continue to the [AutoRAG Workflow at a Glance](#autorag-workflow-at-a-glance) page, then
[Chapter 2](#chapter-2-getting-started) to sign in and get oriented in the interface.

[⬆ Back to Top](#table-of-contents)

---

# AutoRAG Workflow at a Glance

Keep this page in mind — every remaining chapter in this guide is one step on this diagram.

```mermaid
flowchart TD
    A[Create Knowledge Base] --> B[Upload Documents]
    B --> C[Process and Index]
    C --> D[Build Retrieval Pipeline]
    D --> E[Ask Questions]
    E --> F[Evaluate]
    F --> G{Deployment Gate}
    G -->|Blocked| H[Observer]
    H --> I[Diagnoser]
    I --> J[Improve]
    J --> D
    G -->|Passed| K[Deploy]
    K --> L[Monitor]
```

| Step | Covered in |
|---|---|
| Create Knowledge Base, Upload, Process & Index | [Part 2 — Build Knowledge](#part-2--build-knowledge) |
| Build Retrieval Pipeline | [Part 3 — Build Pipeline](#part-3--build-pipeline) |
| Ask Questions, Evaluate | [Part 4 — Validate](#part-4--validate) |
| Observer, Diagnoser, Improve | [Part 5 — Improve](#part-5--improve) |
| Deploy, Monitor | [Part 6 — Production](#part-6--production) |

[⬆ Back to Top](#table-of-contents)

---

# Chapter 2: Getting Started

### Objective

Sign in to AutoRAG Architect so you can begin the tutorial. You have two ways in: the
**Demo Workspace**, which requires nothing from you, or your **own account**, which you create
once and reuse.

This chapter covers the Demo Workspace, since it's the fastest way to start this guide.

### When to Use the Demo Workspace

Use the Demo Workspace if you want to:

- Learn how AutoRAG works
- Follow the exercises in this guide
- Evaluate the platform before setting up your own workspace
- Practice building and evaluating a RAG pipeline without any setup

### Before You Begin

No account is required.

This guide's two sample resources — the Attention paper and its Golden Dataset — are
referenced in every chapter from here on. You'll upload the paper yourself in
[Chapter 7](#chapter-7-upload-and-process-a-document) and import the Golden Dataset in
[Chapter 12](#chapter-12-import-a-golden-dataset); nothing is preloaded for you.

### Procedure

1. Open the AutoRAG Architect landing page.
2. Select **Sign In** in the top navigation.
   **Expected result**: The sign-in page opens.
3. Select **Explore Demo Workspace**.
   **Expected result**: A brief loading state appears while your Demo Workspace is prepared.
4. Wait for the workspace to load.
   **Expected result**: The Dashboard is displayed.

> **Figure 2-1**: [Placeholder — Sign-in page with "Explore Demo Workspace" highlighted]

### What to Expect

The Demo Workspace behaves like a normal AutoRAG workspace. Nothing about the workflow changes
based on how you signed in — the seven steps in [Chapter 1's Typical Workflow](#typical-workflow)
apply identically either way.

### Expected Outcome

You arrive at the Dashboard, ready to begin building your first pipeline.

### Validation Checklist

- [ ] Dashboard opens successfully
- [ ] Navigation sidebar is visible with all sections
- [ ] System status indicator is visible in the top bar
- [ ] You are ready to begin [Chapter 3](#chapter-3-the-dashboard)

### Common Issues

| Symptom | Cause | Resolution |
|---|---|---|
| "Invalid credentials" on manual sign-in | Typed email/password don't match | Use **Explore Demo Workspace** instead of typing credentials manually |
| Dashboard shows existing pipelines you didn't create | You're in a shared team workspace, not a fresh Demo Workspace | Confirm with your workspace administrator which environment you're in |

### Note

The Demo Workspace is intended for learning and evaluation. It follows the same workflow as a
standard AutoRAG workspace, so everything you practice here — creating a Knowledge Base,
building a pipeline, running an evaluation, deploying — transfers directly to your own documents
and workspace later.

### Next Step

Continue to [Chapter 3: The Dashboard](#chapter-3-the-dashboard).

[⬆ Back to Top](#table-of-contents)

---

# Chapter 3: The Dashboard

### Objective

Learn to read the Dashboard in under ten seconds — it's the screen you'll land on every time you
sign in, and it's designed to answer one question immediately: *does anything here need my
attention?*

### What You'll See

The Dashboard is an overview, not a detail page. It shows summary numbers and links out to the
relevant workspace for anything that needs a closer look, rather than duplicating that detail
here.

| Element | What it tells you |
|---|---|
| KPI row | Fleet-wide counts — active pipelines, documents ingested, pending approvals |
| Needs Attention panel | Any pipeline currently breaching a quality, latency, or cost threshold |
| Pipeline table | Every pipeline you have access to, with its latest Unified Score and status |

### Procedure

1. Sign in (or land here automatically after [Chapter 2](#chapter-2-getting-started)).
2. Scan the KPI row for a general sense of workspace activity.
3. Check the Needs Attention panel.
4. Select any pipeline row to open its detail view.

> **Figure 3-1**: [Placeholder — Dashboard with KPI row, Needs Attention panel, and pipeline table annotated]

### Why This Matters

An empty Needs Attention panel is a good sign, not a broken page — it means every monitored
pipeline is currently within its thresholds. You'll see this panel populate for real once you
have a live pipeline to compare against in [Chapter 21](#chapter-21-monitor-a-live-pipeline).

### Expected Outcome

You can state, in one sentence, whether anything in your workspace currently needs attention.

### Validation Checklist

- [ ] You can locate the KPI row, Needs Attention panel, and pipeline table
- [ ] You understand an empty Needs Attention panel means "all clear," not "no data"

### Common Issues

| Symptom | Cause | Resolution |
|---|---|---|
| Pipeline table is empty | No pipelines created yet | Expected at this point — you'll create one starting in [Chapter 6](#chapter-6-create-a-knowledge-base) |

### Next Step

Continue to [Chapter 4: Understanding the Interface](#chapter-4-understanding-the-interface).

[⬆ Back to Top](#table-of-contents)

---

# Chapter 4: Understanding the Interface

### Objective

Get oriented on the navigation structure before you start building, so every screen in the rest
of this guide is already familiar.

### Navigation Sections

The left sidebar is organized into eight sections, covering all 19 screens in AutoRAG:

```mermaid
flowchart LR
    Dash[Core] --> Nav1[Pipeline Studio]
    Dash --> Nav2[Knowledge]
    Dash --> Nav3[Retrieval]
    Dash --> Nav4[Evaluation]
    Dash --> Nav5[Optimization]
    Dash --> Nav6[Deployment]
    Dash --> Nav7[System]
```

| Section | What it's for | Covered in this guide |
|---|---|---|
| Core | The Dashboard | [Chapter 3](#chapter-3-the-dashboard) |
| Pipeline Studio | Building pipelines and reviewing their version history | [Chapter 8](#chapter-8-configure-a-retrieval-pipeline), [Chapter 9](#chapter-9-review-pipeline-history) |
| Knowledge | Managing documents and Knowledge Bases | [Chapter 6](#chapter-6-create-a-knowledge-base), [Chapter 7](#chapter-7-upload-and-process-a-document) |
| Retrieval | Testing pipelines with real questions | [Chapter 10](#chapter-10-test-with-real-questions), [Chapter 11](#chapter-11-explore-answers-in-the-query-playground) |
| Evaluation | Golden datasets, evaluation runs, and experiments | [Chapter 12](#chapter-12-import-a-golden-dataset)–[Chapter 15](#chapter-15-compare-pipelines-with-experiments) |
| Optimization | Diagnoser, Improver, and evolution history | [Chapter 16](#chapter-16-understand-why-a-pipeline-underperforms)–[Chapter 18](#chapter-18-review-evolution-history) |
| Deployment | Promoting pipelines to production, and the audit trail | [Chapter 19](#chapter-19-deploy-a-pipeline), [Chapter 20](#chapter-20-review-audit-logs) |
| System | Monitoring, health, settings, and help | [Chapter 21](#chapter-21-monitor-a-live-pipeline)–[Chapter 24](#chapter-24-find-help-and-documentation) |

The full page-by-page list is in [Appendix A](#appendix-a-navigation-reference).

### Status Indicators

Every workspace screen shows a system status indicator in the top bar. It's a quick, glanceable
answer to "is anything broken right now?" — green means all monitored pipelines are within their
thresholds; anything else means at least one needs attention, and you'll find it faster from the
[Observer Dashboard](#chapter-21-monitor-a-live-pipeline) than by checking pipelines one by one.

### Tooltips (ⓘ)

Wherever you see a small **ⓘ** mark next to a label — a metric name, a status badge, a form
field — hover over it for a one- or two-sentence explanation of what it means and why it
matters. This covers terms like Unified Score, Recall@5, Batch Run, Expected Context, and dozens
more throughout the platform, so you don't need to keep this guide open at every screen once
you're familiar with the workflow.

### Expected Outcome

You can name each sidebar section and know roughly what it's for before opening it.

### Validation Checklist

- [ ] You can locate all eight navigation sections in the sidebar
- [ ] You understand that the Dashboard links out to detail, rather than duplicating it
- [ ] You know to hover a **ⓘ** mark whenever a label or metric name isn't self-explanatory
- [ ] You're ready to begin building in [Part 2](#part-2--build-knowledge)

### Next Step

Continue to [Chapter 5](#chapter-5-terminology) for a quick glossary, or skip ahead to
[Part 2 — Build Knowledge](#part-2--build-knowledge) if you'd rather start building immediately
and refer back to the glossary as terms come up.

[⬆ Back to Top](#table-of-contents)

---

# Chapter 5: Terminology

Use this chapter as a reference — you don't need to read it top to bottom. Each term links back
to the chapter where you'll use it for real.

### Chunking Strategies

How AutoRAG splits a document into searchable pieces. You'll choose one in
[Chapter 7](#chapter-7-upload-and-process-a-document).

| Term | Plain-English meaning |
|---|---|
| Semantic Chunking | Splits text where the *meaning* changes, not at a fixed character count |
| Hierarchical Chunking | Keeps a parent/child relationship — a short child chunk for precise search, with its longer parent available for full context |
| Late Chunking | Embeds the whole document first, then splits — preserves context that gets lost when you chunk before embedding |

### Retrieval Stages

How AutoRAG finds the right passages for a question. You'll configure this in
[Chapter 8](#chapter-8-configure-a-retrieval-pipeline).

| Term | Plain-English meaning |
|---|---|
| Dense Retrieval | Searches by meaning (semantic similarity) |
| Hybrid Retrieval | Combines Dense search with traditional keyword search, so exact terms aren't missed |
| Reranking | A second, more careful pass that re-orders the initial results by relevance |
| HyDE | Generates a hypothetical answer first, then searches for passages similar to *that* — helps with vague questions |

### Evaluation Terms

You'll see all of these in [Chapter 14](#chapter-14-read-the-evaluation-results).

| Term | Plain-English meaning |
|---|---|
| Unified Score | See [Chapter 1](#core-concepts) — the overall 0–1 quality number |
| Faithfulness | See [Chapter 1](#core-concepts) — is the answer grounded in your documents? |
| Context Precision | Of the passages retrieved, what fraction were actually relevant? |
| Context Recall | Of all the relevant passages that exist, what fraction did it find? |
| Answer Relevancy | Does the answer actually address the question asked? |
| Recall@5 | Of the top 5 results returned, how many were relevant? |
| Adversarial Testing | A set of trick questions designed to catch a pipeline making things up |

### Failure Types (F-01–F-06)

You'll see these in the [Diagnoser](#chapter-16-understand-why-a-pipeline-underperforms) when a
pipeline underperforms.

| Code | Plain-English meaning |
|---|---|
| F-01 | Retrieval Miss — it didn't find the right passages at all |
| F-02 | Context Overflow — it found too much and had to cut relevant material to fit |
| F-03 | Hallucination — the answer wasn't grounded in what it retrieved |
| F-04 | Answer Incomplete — it retrieved the right material but the answer didn't fully use it |
| F-05 | Latency Spike — it's taking too long to respond |
| F-06 | Quality Drift — it was fine before, but scores are trending down over time |

### Next Step

You're now oriented on the interface and the vocabulary used throughout the rest of this guide.
Continue to [Part 2 — Build Knowledge](#part-2--build-knowledge) to start building for real.

[⬆ Back to Top](#table-of-contents)

---

# Part 2 — Build Knowledge

## Chapter 6: Create a Knowledge Base

### Objective

A Knowledge Base groups related documents together so a pipeline knows what it's allowed to
search. Before uploading the Attention paper, you need somewhere for it to live.

```mermaid
flowchart LR
    A(("You are here")) --> B[Create Knowledge Base]
    B -.-> C[Upload Documents]
    C -.-> D[Process & Index]
```

### Procedure

1. Open **Knowledge** in the sidebar.
2. Select **New Knowledge Base**.
3. Name it **"Attention Paper KB"**.
   **Expected result**: A new, empty Knowledge Base is created and opened.

> **Figure 6-1**: [Placeholder — "New Knowledge Base" dialog with name field filled in]

### Why This Matters

Knowledge Bases are how AutoRAG keeps document sets separate — a pipeline built against
"Attention Paper KB" will only ever search that Knowledge Base's documents, never anything else
in your workspace. This keeps results predictable as you add more documents later.

### Expected Outcome

An empty "Attention Paper KB" Knowledge Base exists and is ready for documents.

### Validation Checklist

- [ ] "Attention Paper KB" appears in your Knowledge Base list
- [ ] Opening it shows zero documents
- [ ] You're ready to upload in [Chapter 7](#chapter-7-upload-and-process-a-document)

### Next Step

Continue to [Chapter 7: Upload and Process a Document](#chapter-7-upload-and-process-a-document).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 7: Upload and Process a Document

### Objective

Get the Attention paper into AutoRAG and understand what happens to it before it becomes
searchable.

### What AutoRAG Does Behind the Scenes

This is the **Ingestion** agent from [Chapter 1](#the-9-agent-lifecycle) at work:

```mermaid
sequenceDiagram
    participant You
    participant Ingestion
    You->>Ingestion: Upload PDF
    Ingestion->>Ingestion: Parse text from PDF
    Ingestion->>Ingestion: Mask personal information
    Ingestion->>Ingestion: Split into chunks (your chosen strategy)
    Ingestion->>Ingestion: Generate embeddings
    Ingestion-->>You: Document ready to search
```

### Procedure

1. Inside **Attention Paper KB**, select **Upload Document**.
2. Choose the sample file: `attention-is-all-you-need-Paper.pdf`.
3. Choose a chunking strategy (see Decision Point below).
4. Select **Upload**.
   **Expected result**: A processing status appears, moving through Parsing → Chunking →
   Embedding → Ready.

> **Figure 7-1**: [Placeholder — Upload dialog with the sample PDF selected and chunking strategy dropdown open]
>
> **Figure 7-2**: [Placeholder — Processing status bar at 60%, PII-masking step highlighted]

### Decision Point: Which Chunking Strategy?

| Choose... | If... |
|---|---|
| Semantic | You want a sensible default for most documents (recommended for this tutorial) |
| Hierarchical | Your documents have clear section/subsection structure you want preserved |
| Late Chunking | Your questions often depend on context that spans multiple paragraphs |

For this guide, choose **Semantic** — it works well for a structured research paper like this
one, and keeps the rest of the tutorial's numbers consistent with what's shown here.

### Why This Matters

Chunking directly affects retrieval quality. Chunks that are too large drag in irrelevant text;
chunks that are too small lose context. You'll see this trade-off concretely when you review
[Recall and Context Precision](#evaluation-terms) in Chapter 14 — a badly chunked document is one
of the most common causes of a low score.

### Expected Outcome

The Attention paper shows a **Ready** status with a chunk count displayed.

### Validation Checklist

- [ ] Document status reads "Ready," not "Processing" or "Failed"
- [ ] A non-zero chunk count is shown
- [ ] You can view individual chunks and see readable text (not garbled PDF artifacts)

### Common Issues

| Symptom | Cause | Resolution |
|---|---|---|
| Status stuck on "Processing" | Large document or high server load | Wait — an 11-page PDF normally finishes within a minute |
| Status shows "Failed" | Corrupted or unreadable PDF | Re-download the sample file and retry; this doesn't affect any other document in the Knowledge Base |

### Next Step

Continue to [Part 3 — Build Pipeline](#part-3--build-pipeline).

[⬆ Back to Top](#table-of-contents)

---

# Part 3 — Build Pipeline

## Chapter 8: Configure a Retrieval Pipeline

### Objective

A pipeline connects your Knowledge Base to a set of retrieval settings so you can start asking
it questions. This is where most of your tuning decisions live.

```mermaid
sequenceDiagram
    participant Builder
    participant VectorIndex as Vector Index
    Builder->>VectorIndex: Embed each chunk
    Builder->>VectorIndex: Index by meaning
    Note over Builder,VectorIndex: Pipeline is now searchable
```

### Procedure

1. Open **Pipeline Studio** in the sidebar.
2. Select **Create Pipeline**.
3. Name it, and link it to **Attention Paper KB**.
4. Choose a retrieval mode (see Decision Point below).
5. Choose whether to enable Reranking and HyDE.
6. Select **Save**.
   **Expected result**: The pipeline appears in your Pipeline list with a "Ready to test" status.

> **Figure 8-1**: [Placeholder — Pipeline Studio configuration screen with retrieval mode, reranking, and HyDE toggles]

### Decision Point: Which Retrieval Mode?

| Choose... | If... |
|---|---|
| Dense | Your questions are conceptual and don't rely on exact terminology |
| Hybrid | Your documents contain specific terms, names, or codes users will search for verbatim (recommended for this tutorial — the Attention paper has specific terms like "multi-head attention") |

### Decision Point: Enable Reranking?

| Choose... | If... |
|---|---|
| On | You want the most relevant results prioritized, at a small added cost/latency (recommended) |
| Off | You need the fastest possible response and can tolerate slightly lower precision |

### Decision Point: Enable HyDE?

| Choose... | If... |
|---|---|
| On | Users frequently ask vague or high-level questions |
| Off | Your questions are already specific and well-formed (fine to leave off for this tutorial) |

### Why This Matters

These choices determine what Recall and Context Precision look like when you evaluate this
pipeline in [Chapter 14](#chapter-14-read-the-evaluation-results). There's no universally correct
setting — the Decision Point tables above reflect trade-offs, not one option being strictly
better.

### Expected Outcome

A saved, named pipeline linked to "Attention Paper KB," ready to accept test questions.

### Validation Checklist

- [ ] Pipeline appears in the Pipeline Studio list
- [ ] Status reads "Ready to test"
- [ ] The Knowledge Base link shows "Attention Paper KB"

### Next Step

Continue to [Chapter 9: Review Pipeline History](#chapter-9-review-pipeline-history).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 9: Review Pipeline History

### Objective

Understand where pipeline versions live before you start creating more than one — every
significant change (including the improvements you'll apply in
[Chapter 17](#chapter-17-apply-an-improvement)) creates a new version rather than overwriting the
one you're looking at.

### Procedure

1. Open **Pipeline Studio** in the sidebar, then **Pipeline History**.
2. Select your pipeline.
3. Review the version list — each entry shows its configuration and, once evaluated, its Unified
   Score.

> **Figure 9-1**: [Placeholder — Pipeline History screen showing a version list with score column]

### Why This Matters

Nothing you've already evaluated or deployed is ever silently changed. If an improvement in
[Part 5](#part-5--improve) doesn't help, the earlier version is still here, unaffected, and you
can fall back to it.

### Expected Outcome

You can find every version of a pipeline and compare their scores side by side.

### Validation Checklist

- [ ] Your pipeline from Chapter 8 appears with exactly one version
- [ ] You know this list will grow as you apply improvements later in this guide

### Next Step

Continue to [Part 4 — Validate](#part-4--validate).

[⬆ Back to Top](#table-of-contents)

---

# Part 4 — Validate

## Chapter 10: Test with Real Questions

### Objective

Before running a formal evaluation, sanity-check the pipeline with a few real questions using the
Retrieval Explorer — this catches obvious problems early, without needing the full Golden
Dataset yet.

### Retrieval Explorer ≠ LLM Answer (corrected 02-Aug-2026)

**The Retrieval Explorer is a debugger for retrieval only — it never calls the LLM.** It shows
you *how* AutoRAG found candidate context; it does not generate an answer. Verified directly
against `components/retrieval/RetrievalPipeline.tsx`, whose own header comment states the pipeline
"stops there — no answer generation, no evaluation." The full RAG pipeline has three distinct
stages, and this chapter covers only the first:

```
RETRIEVAL (this chapter — Retrieval Explorer)
  User Question -> Query Rewrite (optional) -> Embedding -> Hybrid Search (RRF)
    -> Reranker -> Top-K Chunks
  |
  | Retrieval Explorer ends here
  v
INFERENCE (Chapter 11 — Query Playground, or an Evaluation run)
  Context + Question -> LLM Generation -> Generated Answer
  v
EVALUATION (Chapter 13 — Run an Evaluation)
  Correctness, Answer Relevancy, Faithfulness, Context Precision, Context Recall,
  Citation Accuracy, Latency, Cost -> Quality Score -> Unified Score -> Deploy / HITL / Improve
```

So: **Retrieval Explorer answers "did we retrieve the right information?"** The Query Playground
and Evaluation pages answer "did the LLM produce a good answer from that information?" Together
they diagnose the two halves of the pipeline separately, rather than mixing retrieval bugs and
generation bugs into one opaque "the answer was wrong" symptom.

### What AutoRAG Does Behind the Scenes

```mermaid
sequenceDiagram
    participant You
    participant QueryRewriter as Query Rewriter
    participant Embed as Embedding
    participant Hybrid as Hybrid Search (RRF)
    participant Rerank as Reranker
    You->>QueryRewriter: Ask a question
    QueryRewriter->>Embed: Clarified query (or pass-through, if already clear)
    Embed->>Hybrid: Query vector
    Hybrid->>Rerank: Candidate chunks (dense + BM25, fused)
    Rerank-->>You: Top-K ranked chunks (no LLM call yet)
```

### Reading Each Stage Card

The Retrieval Pipeline panel shows one card per real stage (`components/retrieval/RetrievalPipeline.tsx`),
each with its own latency:

| Stage | What it does | If you see `Not run for this request` |
|---|---|---|
| **Query Rewrite** | Rewrites an ambiguous query into a clearer one before embedding (e.g. "Revenue" → "financial performance, EBITDA, net income, cash flow") | Your query was already clear enough — query rewrite is currently a pass-through, this is normal, not a failure |
| **Embedding** | Converts your question into a vector for similarity search | — |
| **Hybrid Search (RRF)** | Runs semantic (vector) search *and* keyword (BM25) search in parallel, then merges the two rankings via Reciprocal Rank Fusion | — |
| **Reranker** | A cross-encoder re-scores every candidate chunk against your exact question and reorders them — this is why the final order can differ from the raw retrieval order | — |

**Chunk scores**: each retrieved chunk shows both a `retrieval_score` (from Hybrid Search — how
relevant the search engine thought it was) and a `rerank_score` (from the reranker — how relevant
the cross-encoder believes it is for *this specific question*). These can disagree — a chunk with
a mediocre `retrieval_score` but a strong `rerank_score` will still rank near the top, and vice
versa; that's the reranker doing its job, not an inconsistency.

**Recall@5: `NOT COLLECTED` is correct, not a failure.** Recall@5 can only be computed by comparing
retrieved chunks against a curated set of *expected* correct chunks for that exact question — data
that only exists inside a published Golden Dataset (`evaluation_datasets`/`golden_questions`, see
[Chapter 12](#chapter-12-import-a-golden-dataset)). An ad-hoc Retrieval Explorer question has no
such ground truth, so the platform honestly reports `NOT COLLECTED` rather than fabricating a
number — this is the same "never fabricate a metric with no data behind it" discipline used
throughout AutoRAG. The panel's `evaluation_mode: DIAGNOSTIC` field marks this explicitly as an
ad-hoc test, distinct from a real Golden Dataset evaluation run.

**Performance note**: the Reranker stage is frequently the slowest — if `COHERE_API_KEY` isn't
configured in your environment, retrieval falls back to a local BGE cross-encoder
(`BAAI/bge-reranker-base`) running on CPU, which is meaningfully slower than Cohere's hosted,
GPU-backed rerank API. A multi-second Reranker stage in that case reflects the fallback path, not
a defect — see [Chapter 21](#chapter-21-monitor-a-live-pipeline) if you want to track this over
time via Observer.

### Procedure

1. Open **Retrieval Explorer** in the sidebar.
2. Select your pipeline.
3. Ask a question drawn from your document, for example: *"What is multi-head attention?"*
4. Review the per-stage timing breakdown, the ranked chunks, and each chunk's `retrieval_score` /
   `rerank_score`.

> **Figure 10-1**: [Placeholder — Retrieval Explorer with a question asked and ranked source chunks visible]

### Expected Outcome

Relevant chunks returned and ranked, with a visible per-stage latency breakdown. No generated
answer appears on this page — that's expected (see the diagram above), not a missing feature.

### Validation Checklist

- [ ] The top-ranked chunk(s) are topically relevant to the question
- [ ] The per-stage timing breakdown is visible (Rewrite / Embedding / Hybrid Search / Reranker)
- [ ] You understand why `Recall@5` shows `NOT COLLECTED` for this ad-hoc query
- [ ] You know the Retrieval Explorer will never show a generated answer — that's Chapter 11 or Evaluation

### Common Issues

| Symptom | Cause | Resolution |
|---|---|---|
| No relevant chunks returned | Retrieval mode may not fit your question style, or the document didn't index cleanly | Revisit the [Decision Point](#decision-point-which-retrieval-mode) in Chapter 8, or confirm the document processed successfully in [Chapter 7](#chapter-7-upload-and-process-a-document) |
| No chunks returned at all | The pipeline found nothing above its relevance threshold | Try a more specific question |
| Reranker stage takes 10+ seconds | Local BGE fallback (no `COHERE_API_KEY` configured) running cross-encoder inference on CPU | Expected without a Cohere key; first query after backend restart is also slower (one-time model download) |
| Total latency far above the 3s SLA target | The 3s p95 target assumes the hosted Cohere reranker path, not the local CPU fallback | Configure `COHERE_API_KEY` for production-representative latency numbers |

### Next Step

Continue to [Chapter 11: Explore Answers in the Query Playground](#chapter-11-explore-answers-in-the-query-playground) — that's where the LLM actually generates an answer from these retrieved chunks.

[⬆ Back to Top](#table-of-contents)

---

## Chapter 11: Explore Answers in the Query Playground

### Objective

The Retrieval Explorer (Chapter 10) is a debugging tool — it shows you chunks and citations. The
Query Playground is different: it's a plain conversational view of the pipeline, closer to what
an end user would actually experience.

### When to Use Which

| Use... | When... |
|---|---|
| Retrieval Explorer | You need to see *why* an answer came out the way it did — citations, chunk scores |
| Query Playground | You want to experience the pipeline as a normal user would, or demonstrate it to a non-technical stakeholder |

### Procedure

1. Open **Query Playground** in the sidebar.
2. Select your pipeline.
3. Ask a question conversationally, the way a real user would type it — for example: *"How does
   this model handle long sentences?"*
4. Continue the conversation with a follow-up question.

> **Figure 11-1**: [Placeholder — Query Playground showing a back-and-forth conversation with the pipeline]

### Why This Matters

A pipeline that performs well in the Retrieval Explorer's structured tests should also feel
natural in an open conversation. If it doesn't, that gap is worth noting before you move on to a
formal evaluation.

### Expected Outcome

A natural, multi-turn exchange with the pipeline that reads like a real conversation.

### Validation Checklist

- [ ] You received a coherent answer to a conversationally phrased question
- [ ] A follow-up question was understood in context

### Next Step

Continue to [Chapter 12: Import a Golden Dataset](#chapter-12-import-a-golden-dataset) for a
formal, repeatable evaluation.

[⬆ Back to Top](#table-of-contents)

---

## Chapter 12: Import a Golden Dataset

### Objective

A Golden Dataset is a fixed set of questions with known-correct answers, used to score a
pipeline consistently every time you change it. Manual spot-checks (Chapters 10–11) don't scale —
this does.

### Procedure

1. Open **Golden Datasets** in the sidebar.
2. Select **Import Dataset**.
3. Choose the sample file: the Attention Paper Golden Dataset (17 questions).
4. Map columns as prompted (see Common Issues below — one mapping needs your attention).
5. Select **Import**.
   **Expected result**: 17 questions appear in the dataset, each with a category, difficulty,
   and reference answer.

> **Figure 12-1**: [Placeholder — Import dialog with the column-mapping step shown, `ground_truth_answer` being mapped to `reference_answer`]

### Common Issues

| Symptom | Cause | Resolution |
|---|---|---|
| The answer column doesn't auto-map | The sample file's answer column is named `ground_truth_answer`; AutoRAG's importer expects `reference_answer` | Manually map `ground_truth_answer` → `reference_answer` during import — this is a one-time, one-field step |
| `metric_focus` / `reference_pages` fields show as unmapped | The sample file doesn't include these optional fields | Leave them unmapped — they're optional and don't block the import |

### Why This Matters

A consistent Golden Dataset is what makes "before vs. after" comparisons meaningful in
[Part 5 — Improve](#part-5--improve). Without it, you'd only have a subjective impression of
whether a change helped.

### Expected Outcome

17 questions imported and visible in the dataset, each correctly mapped to a reference answer.

### Validation Checklist

- [ ] Dataset shows 17 questions
- [ ] Each question displays a non-empty reference answer
- [ ] No required fields show as unmapped

### Next Step

Continue to [Chapter 13: Run an Evaluation](#chapter-13-run-an-evaluation).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 13: Run an Evaluation

### Objective

Score your pipeline against all 17 questions at once, producing the Unified Score and
Faithfulness numbers introduced in [Chapter 1](#core-concepts).

### What AutoRAG Does Behind the Scenes

This is the **Evaluator** agent's 3-layer evaluation stack:

```mermaid
flowchart TD
    A[17 Golden Questions] --> B[Unified Score]
    A --> C[RAGAS Metrics]
    A --> D[Adversarial Testing]
    B --> E{Deployment Gate}
    C --> E
    D --> E
```

### Procedure

1. Open **Evaluation Center** in the sidebar.
2. Select your pipeline and the Attention Paper Golden Dataset.
3. Select **Run Evaluation**.
   **Expected result**: A progress indicator runs through all 17 questions, then displays a
   results summary.

> **Figure 13-1**: [Placeholder — Evaluation progress screen, 9 of 17 questions complete]

### Expected Outcome

A completed evaluation run with a Unified Score, a Faithfulness score, and per-question results.

### Validation Checklist

- [ ] Evaluation status reads "Completed," not "Failed"
- [ ] A Unified Score and Faithfulness score are both displayed
- [ ] All 17 questions show individual results

### Common Issues

| Symptom | Cause | Resolution |
|---|---|---|
| Evaluation fails partway through | One question's context exceeded the token budget (F-02) | Check the specific failing question; this doesn't require re-importing the dataset |

### Next Step

Continue to [Chapter 14: Read the Evaluation Results](#chapter-14-read-the-evaluation-results) to
understand what these numbers mean.

[⬆ Back to Top](#table-of-contents)

---

## Chapter 14: Read the Evaluation Results

### Objective

Turn the numbers from Chapter 13 into a decision: is this pipeline good enough, and if not, why?

### How to Read Each Metric

| If this metric is low... | It usually means... |
|---|---|
| Context Precision | Retrieval is returning irrelevant passages alongside the relevant ones |
| Context Recall | Relevant passages exist in the Knowledge Base but aren't being found |
| Faithfulness | The model is answering beyond what the retrieved context actually supports |
| Answer Relevancy | The answer doesn't directly address what was asked, even if it's accurate |

> **Figure 14-1**: [Placeholder — Evaluation results screen with Unified Score, Faithfulness, and the four RAGAS sub-metrics]

### Why This Matters

These aren't abstract numbers — each one points at a specific stage of the
[9-Agent Lifecycle](#the-9-agent-lifecycle). A low Context Recall points at retrieval
([Chapter 8](#chapter-8-configure-a-retrieval-pipeline)); a low Faithfulness points at generation.
Knowing which one is low tells you where to look before you touch anything.

### Who Scored This Run — the LLM Judge (added 07-Aug-2026)

The Faithfulness, Answer Relevancy, Context Precision, and Answer Correctness numbers above aren't
generated by the same model that answered your question — they're graded by a separate **LLM
Judge**, on its own provider chain (default: OpenRouter → Meta Llama 3.3 70B Instruct, with
Gemini/KiMi as fallback), independent of whichever provider generated the answer itself. The
Evaluation Engine Card (Evaluation Center) shows exactly which provider and model judged this run,
side by side with what Generation, the Embedding model, and the Reranker used — "Not available"
appears honestly wherever a field genuinely isn't captured (the Reranker's exact choice is a
runtime fallback decision, not a stored per-pipeline setting). This separation exists so the judge
can be swapped, audited, or fall back independently of the model answering your questions — before
it, both used the exact same failover chain with no separate record of which provider actually
judged a run.

Just as important: the judge always scores against the **same context Generation actually saw** —
the Compressor's full token-budgeted `compressed_context`, not a shortened preview. A prior defect
had the judge scoring only the first two retrieved chunks (400 characters each), which could make
a genuinely well-grounded answer look unfaithful simply because its supporting detail lived past
chunk #2. If you ever see Faithfulness or Context Recall drop to 0.00 on an answer that otherwise
looks well-supported, that specific bug is fixed as of 07-Aug-2026 — worth re-running the
evaluation rather than assuming the pipeline itself regressed.

### AI Insights

Scroll to the bottom of the Results tab and you'll find an **AI Insights** panel. It reads the
same metrics you just reviewed above and turns them into a short Summary, a handful of Key
Findings (each tagged ✓ or ⚠), and Recommendations — plus, if any questions scored below the
deployment threshold, a **Next Best Action** button straight to the Failed Questions tab. It's
entirely computed from the numbers already on this page (no external model call) — the footer
says as much: "No LLM used — 100% deterministic."

### Expected Outcome

You can state, in one sentence, whether this pipeline is deploy-eligible and why — checking your
two numbers against the gate table in [Chapter 1's Core Concepts](#core-concepts).

### Validation Checklist

- [ ] You can identify your pipeline's weakest metric
- [ ] You know whether it's currently deploy-eligible, needs approval, or is blocked
- [ ] You've reviewed the AI Insights panel's Summary and Recommendations at the bottom of the page

### Next Step

- Continue to [Chapter 15: Compare Pipelines with Experiments](#chapter-15-compare-pipelines-with-experiments)
  to see how this pipeline stacks up against an alternative configuration.
- If your score is already 0.85 or higher with Faithfulness passing, you can also skip ahead to
  [Part 6 — Production](#part-6--production).
- Otherwise, continue to [Part 5 — Improve](#part-5--improve).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 15: Compare Pipelines with Experiments

### Objective

An **Experiment** is a recorded evaluation of a specific pipeline configuration, model, and
retrieval setting — every evaluation you complete (Chapter 13) automatically becomes one. This
chapter compares two of them side by side, so you can prove a change actually helped rather than
eyeballing two separate evaluation runs.

### When to Use Experiments vs. a Single Evaluation

| Use... | When... |
|---|---|
| Evaluation ([Chapter 13](#chapter-13-run-an-evaluation)) | You want to score one pipeline |
| Experiments | You want to compare two already-completed evaluations head-to-head |

### Procedure

1. Open **Experiments** in the sidebar. Every completed evaluation from Chapter 13 already
   appears as a row in **All Experiments** — there is no separate step to create one.
2. In the table, select the checkbox for two experiments you want to compare (a counter shows
   "X/2 selected for comparison"; a third selection is not allowed until you deselect one).
   **Expected result**: A comparison view renders automatically below the table once exactly two
   are selected, showing both experiments' Unified Score, Faithfulness, and per-metric breakdown
   side by side — no separate "compare" button to press.
3. Scroll down to the **Metrics Dashboard** for trend charts across every experiment (quality,
   latency, cost, volume by pipeline version), and the **Promotion Queue** for experiments that
   are ready to move toward deployment.

> **Figure 15-1**: [Placeholder — Experiments table with two rows checked and the comparison view rendered below]

### Why This Matters

This is how you turn a Decision Point (like the retrieval mode choice from
[Chapter 8](#chapter-8-configure-a-retrieval-pipeline)) into an evidence-based decision instead of
a guess — using evaluations you already ran, not a separate test you have to set up.

### Expected Outcome

A clear, side-by-side comparison identifying which of your two selected experiments scored
higher, and on which specific metric.

### Validation Checklist

- [ ] At least two completed experiments exist (from Chapter 13's evaluations)
- [ ] Selecting two of them renders the comparison view automatically
- [ ] You can identify which one scored higher, and on which metric

### Next Step

Continue to [Part 5 — Improve](#part-5--improve).

[⬆ Back to Top](#table-of-contents)

---

# Part 5 — Improve

## Chapter 16: Understand Why a Pipeline Underperforms

### Objective

Before changing anything, let the Diagnoser tell you *why* the pipeline scored the way it did —
guessing wastes a retry.

### What AutoRAG Does Behind the Scenes

```mermaid
flowchart LR
    A[Low Score Detected] --> B[Observer]
    B --> C[Diagnoser]
    C --> D{Which Failure Type?}
    D --> F01[F-01 Retrieval Miss]
    D --> F02[F-02 Context Overflow]
    D --> F03[F-03 Hallucination]
    D --> F04[F-04 Answer Incomplete]
    D --> F05[F-05 Latency Spike]
    D --> F06[F-06 Quality Drift]
```

### Procedure

1. Open **Diagnoser** in the sidebar.
2. Select the evaluation run from Chapter 13.
3. Review the assigned failure type and its supporting evidence.

> **Figure 16-1**: [Placeholder — Diagnoser screen showing an assigned failure code with supporting evidence]

### AI Insights

Below the Recommendations and Evidence sections, the **AI Insights** panel restates the primary
failure code and its diagnosis confidence in plain language, then links straight to the Improver
Workspace as its Next Best Action — a shortcut to [Chapter 17](#chapter-17-apply-an-improvement)
if you'd rather skip ahead once you've confirmed the diagnosis makes sense.

### Expected Outcome

A specific failure code (see the [glossary](#failure-types-f-01f-06)), with evidence pointing at
the exact metric or question that triggered it.

### Validation Checklist

- [ ] A failure type is displayed, not a generic "low score" message
- [ ] Supporting evidence (specific metric, specific question) is visible

### Next Step

Continue to [Chapter 17: Apply an Improvement](#chapter-17-apply-an-improvement).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 17: Apply an Improvement

### Objective

Act on the Diagnoser's finding, then re-run the evaluation to confirm it actually helped.

### Procedure

1. Open **Improver** in the sidebar.
2. Review the suggested configuration change (for example, switching chunking strategy if F-01
   or F-02 was diagnosed).
3. Select **Apply Improvement**.
   **Expected result**: A new pipeline version is created with the suggested change applied.
4. Return to [Chapter 13](#chapter-13-run-an-evaluation) and re-run the evaluation against this
   new version.

> **Figure 17-1**: [Placeholder — Improver screen showing a suggested configuration change with an "Apply Improvement" button]

### Why This Matters

Every version is kept, not overwritten — so you can always compare the before-and-after Unified
Score side by side using [Pipeline History](#chapter-9-review-pipeline-history), and roll back to
the previous version if the change didn't help.

### AI Insights

The **AI Insights** panel at the top of this page (an exception to its usual bottom-of-page
placement on other screens, so the story reads before the raw configuration cards) connects
Evaluation's verdict, Diagnoser's classification, and the change proposed here into one sentence
— followed by a pipeline journey strip showing where you are in the loop. Below that, the panel
offers **Queue for Evaluation** as its recommended next action — the same step you're about to
take manually in step 4 below (the primary button there reads **Generate Pipeline v{N+1} &
Evaluate**; same action, worded to match what it actually does).

### Expected Outcome

A new pipeline version with an improved Unified Score, confirmed by re-evaluation — not just
assumed.

### Validation Checklist

- [ ] A new version number appears for the pipeline
- [ ] Re-running the evaluation shows a Unified Score equal to or higher than before
- [ ] If the score didn't improve, the previous version is still available to fall back to

### Next Step

Continue to [Chapter 18: Review Evolution History](#chapter-18-review-evolution-history).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 18: Review Evolution History

### Objective

See the complete, explainable lineage of how your pipeline got from its first version to its
current one — which diagnosis led to which improvement, at every step.

### Procedure

1. Open **Evolution History** in the sidebar.
2. Select your pipeline.
3. Review the **AI Insights** panel at the top of the page — a one-sentence synthesis of how many
   versions the pipeline has been through and what's changed — and the pipeline journey strip
   beneath it showing where this pipeline currently sits in the build → evaluate → deploy loop.
4. Review the timeline: each entry shows the failure type diagnosed and the improvement applied
   in response. Below the timeline, the **Configuration Changes** section diffs exactly which
   fields changed between the two most recent versions.

> **Figure 18-1**: [Placeholder — Evolution History timeline showing version 1 -> diagnosis -> version 2]

### Why This Matters

This is your audit trail for *why* the pipeline looks the way it does — useful when explaining a
configuration choice to a teammate or reviewer without having to remember it from memory. The
Configuration Changes diff means you never have to guess which fields moved between your two
most recent versions — it's shown explicitly, not just implied by the diagnosis text.

### Expected Outcome

A chronological view connecting every version change back to the diagnosis that caused it.

### Validation Checklist

- [ ] The timeline shows at least the improvement you applied in Chapter 17
- [ ] Each entry links a specific failure type to a specific configuration change

### Next Step

Once your Unified Score is 0.85 or higher (or 0.70+ with an approval path) and Faithfulness
passes, continue to [Part 6 — Production](#part-6--production).

[⬆ Back to Top](#table-of-contents)

---

# Part 6 — Production

## Chapter 19: Deploy a Pipeline

### Objective

Promote a validated pipeline so it can serve real questions, using a rollout method that can be
undone instantly if something goes wrong.

### What AutoRAG Does Behind the Scenes

```mermaid
flowchart LR
    A[New Version] --> B[Shift Traffic Gradually]
    B --> C{Health Check Passes?}
    C -->|Yes| D[Fully Promoted]
    C -->|No| E[Automatic Rollback]
```

### Procedure

1. Open **Deployment Center** in the sidebar — the page itself is titled **Approve & Deploy**.
2. Select the pipeline version that passed evaluation.
3. Review the gate decision shown in the Quality Gate Summary (**Deploy Eligible** / **HITL
   Required** / **Hard Block**).
4. If the gate allows it, enter the Evaluation run ID and the immutable ECS task ARN for the
   version you're deploying. If the gate is **HITL Required**, also paste the approval token
   obtained through your organization's own approval process — there's no in-app "request
   approval" workflow; the token is issued outside AutoRAG and pasted in here.
5. Select **Deploy**. **Expected result**: A Blue/Green rollout status appears; once health checks
   pass, use **Promote** to complete the cutover, or **Rollback** if something looks wrong.

> **Figure 19-1**: [Placeholder — Approve & Deploy screen showing the gate decision and the Deploy/Promote/Rollback controls]

### Why This Matters

A gradual Blue/Green rollout means a bad deployment only ever affects the canary slice, and you
choose when to promote it to full traffic — or roll it back — rather than an all-or-nothing
cutover.

### AI Insights

The **AI Insights** panel on this page gives you the gate decision in one sentence —
"recommended for production deployment" or the specific reason it's blocked (a hard-blocked
Faithfulness score, an adversarial failure, or a HITL approval requirement) — so you don't have
to cross-reference the Quality Gate Summary table yourself.

### Expected Outcome

The pipeline shows a "Live" status in the Deployment Center.

### Validation Checklist

- [ ] Deployment status reads "Live"
- [ ] The deployed version number matches the one you evaluated
- [ ] No rollback notice is present

### Next Step

Continue to [Chapter 20: Review Audit Logs](#chapter-20-review-audit-logs).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 20: Review Audit Logs

### Objective

See a permanent record of every meaningful action taken on your pipelines — deployments,
approvals, and rollbacks — for accountability and compliance.

### Procedure

1. Open **Audit Logs** in the sidebar.
2. Filter by event type or run ID if needed.
3. Locate the deployment you performed in Chapter 19. Each row shows a **Severity** badge
   (derived automatically from the event type) and a plain-language description of what happened,
   not just the raw event type code.

> **Figure 20-1**: [Placeholder — Audit Logs screen with a deployment event expanded, showing its severity, timestamp, and description]

### Why This Matters

Every entry here is permanent — it can never be edited or deleted, including by an
administrator. This gives you (and any compliance reviewer) a trustworthy record of exactly
*what* happened to a given pipeline version and *when*. Note that AutoRAG does not yet have a
per-user identity system — an entry records the HITL approval token used and the organization,
not a named reviewer — so "who approved it" isn't something this screen (or the platform) can
answer today.

> **Updated 07-Aug-2026**: clicking a row now opens a slide-out Details panel (rather than
> expanding the row in place) with the same Timestamp/Severity/Category/Run ID/Trace ID/raw
> payload, plus a link into the related Evaluation Results tab when a Run ID is present. Every
> timestamp on this screen — in the row and in the Details panel — now always shows the full,
> exact date and time, not just a relative "X ago" value; audit and compliance records need to
> distinguish same-day events (two evaluations, or a rollback shortly after a deploy), where a
> bare "2 hrs ago" isn't enough to tell them apart.

### Expected Outcome

You can find the specific deployment event from Chapter 19, with its timestamp and severity
visible.

### Validation Checklist

- [ ] Your Chapter 19 deployment appears as an entry
- [ ] The entry shows a timestamp, a Severity badge, and a plain-language description

### Next Step

Continue to [Chapter 21: Monitor a Live Pipeline](#chapter-21-monitor-a-live-pipeline).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 21: Monitor a Live Pipeline

### Objective

Confirm your deployed pipeline keeps performing well after launch — evaluation happens once, but
production runs continuously.

### What AutoRAG Does Behind the Scenes

```mermaid
flowchart TD
    A[Live Pipeline Traffic] --> B[Observer]
    B --> C[Latency Tracking]
    B --> D[Cost Tracking]
    B --> E[Quality Tracking]
    C & D & E --> F{Threshold Breached?}
    F -->|Yes| G[Alert Raised]
    F -->|No| H[All Clear]
```

### Procedure

1. Open **Observer** in the sidebar.
2. Locate your pipeline in the fleet overview.
3. Review its latency, cost, and quality trend.

> **Figure 21-1**: [Placeholder — Observer Dashboard fleet overview with one pipeline's trend charts expanded]

### AI Insights

Scroll to the bottom of the Observer Dashboard for the **AI Insights** panel — a fleet-wide
summary ("N pipelines monitored, no quality regressions detected" or a count of active alerts),
with a **Open Diagnoser Workspace** link as its Next Best Action whenever an alert needs
investigating.

### Expected Outcome

A clear read on whether your pipeline is stable, with any alerts visible and attributable to a
specific metric.

### Validation Checklist

- [ ] Your pipeline appears in the Observer Dashboard
- [ ] Latency, cost, and quality are all visible at a glance
- [ ] If an alert is present, you can identify which threshold triggered it

### Next Step

If an alert appears, continue to [Chapter 25: Troubleshooting](#chapter-25-troubleshooting) after
reviewing [Chapter 22](#chapter-22-check-system-health) to rule out a platform-wide issue.
Otherwise, continue to [Chapter 22: Check System Health](#chapter-22-check-system-health).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 22: Check System Health

### Objective

Tell the difference between "my pipeline has a problem" (Observer, Chapter 21) and "AutoRAG
itself has a problem" (System Health) — they're separate questions with separate answers.

### Procedure

1. Open **System Health** in the sidebar.
2. Review the status of each core service.

> **Figure 22-1**: [Placeholder — System Health screen with all core services showing a healthy status]

### Why This Matters

If System Health shows a problem, it explains symptoms across *every* pipeline at once — for
example, all uploads failing, not just one. If System Health is clear but Observer flagged an
alert, the problem is specific to that one pipeline, not the platform.

### Expected Outcome

You can state whether any platform-wide issue exists, separately from any single pipeline's
performance.

### Validation Checklist

- [ ] All core services show a healthy status
- [ ] You understand this page answers a different question than the Observer Dashboard

### Common Issues

| Symptom | Cause | Resolution |
|---|---|---|
| A service shows unhealthy, and multiple unrelated pipelines show problems at once | Platform-wide issue, not a pipeline-specific one | Check back after a few minutes; this is not something an individual pipeline change can fix |

### Next Step

Continue to [Chapter 23: Configure Settings](#chapter-23-configure-settings).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 23: Configure Settings

### Objective

Know where workspace-level preferences live, even though this tutorial doesn't require changing
any of them.

### Procedure

1. Open **Settings** in the sidebar.
2. Review the available tabs: Profile, Organization, Notifications, Theme, and Workspace. (Team
   member management and API key management exist as routes but are intentionally hidden from
   this nav until their backends are real — showing an empty placeholder tab was judged worse
   than not showing one at all.)

> **Figure 23-1**: [Placeholder — Settings screen with the tab list visible]

### Expected Outcome

You know where to go if you later need to update your profile, notification preferences, or
workspace appearance.

### Validation Checklist

- [ ] You can locate the Settings page and its tabs

### Next Step

Continue to [Chapter 24: Find Help and Documentation](#chapter-24-find-help-and-documentation).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 24: Find Help and Documentation

### Objective

Know where to go for in-app reference material when you need something this guide doesn't cover.

### Procedure

1. Open **Help & Documentation** in the sidebar.
2. Browse the four tabs: **Help Center** (getting-started steps, platform guides, troubleshooting,
   FAQ), **User Guide** (this document, rendered in-app), **Developer Portal**, and **Architecture
   & Governance**.

> **Figure 24-1**: [Placeholder — Help & Documentation screen with the four tabs visible]

> **Updated 07-Aug-2026**: the Help Center tab now has a real search box at the top —
> type a term (e.g. "deploy", "unified score", "upload failed") to filter the Quick Start
> steps, Platform Guides, Troubleshooting topics, and FAQ down to matching entries, instead
> of scrolling the full page. The FAQ section is also now a collapsible accordion — questions
> are collapsed by default and expand on click, rather than showing all seven answers at once.

### Expected Outcome

You know where in-app help lives, separate from this guide — and that this guide itself is one of
the four tabs, not a separate document you have to go find.

### Validation Checklist

- [ ] You can locate the Help & Documentation page and its four tabs

### Next Step

Continue to [Chapter 25: Troubleshooting](#chapter-25-troubleshooting).

[⬆ Back to Top](#table-of-contents)

---

## Chapter 25: Troubleshooting

### Objective

Know where to look first when something isn't behaving as expected, without re-reading the whole
guide.

### Quick Reference

| Symptom | Start here |
|---|---|
| Document won't process | [Chapter 7 — Common Issues](#chapter-7-upload-and-process-a-document) |
| Answers seem off-topic | [Chapter 10 — Common Issues](#chapter-10-test-with-real-questions) |
| Golden Dataset import issues | [Chapter 12 — Common Issues](#chapter-12-import-a-golden-dataset) |
| Low Unified Score or Faithfulness | [Chapter 14](#chapter-14-read-the-evaluation-results) → [Chapter 16](#chapter-16-understand-why-a-pipeline-underperforms) |
| Deployment blocked | [Chapter 1's gate table](#core-concepts) explains exactly which condition failed |
| Production alert | [Chapter 21](#chapter-21-monitor-a-live-pipeline) → [Chapter 22](#chapter-22-check-system-health) to rule out a platform-wide cause → [Chapter 16](#chapter-16-understand-why-a-pipeline-underperforms) for root cause |

### Next Step

You've completed the full AutoRAG Architect workflow, from an empty Knowledge Base to a
monitored production pipeline, covering every screen in the sidebar. Return to any chapter above
as a reference the next time you build a pipeline of your own.

[⬆ Back to Top](#table-of-contents)

---

# Appendix A: Navigation Reference

Every sidebar section and screen, and where each is covered in this guide.

| Section | Screen | Covered in |
|---|---|---|
| Core | Dashboard | [Chapter 3](#chapter-3-the-dashboard) |
| Pipeline Studio | Pipeline Studio | [Chapter 8](#chapter-8-configure-a-retrieval-pipeline) |
| Pipeline Studio | Pipeline History | [Chapter 9](#chapter-9-review-pipeline-history) |
| Knowledge | Documents | [Chapter 7](#chapter-7-upload-and-process-a-document) |
| Knowledge | Knowledge Base | [Chapter 6](#chapter-6-create-a-knowledge-base) |
| Retrieval | Retrieval Explorer | [Chapter 10](#chapter-10-test-with-real-questions) |
| Retrieval | Query Playground | [Chapter 11](#chapter-11-explore-answers-in-the-query-playground) |
| Evaluation | Evaluation Center | [Chapter 13](#chapter-13-run-an-evaluation), [Chapter 14](#chapter-14-read-the-evaluation-results) |
| Evaluation | Golden Datasets | [Chapter 12](#chapter-12-import-a-golden-dataset) |
| Evaluation | Experiments | [Chapter 15](#chapter-15-compare-pipelines-with-experiments) |
| Optimization | Observer | [Chapter 21](#chapter-21-monitor-a-live-pipeline) |
| Optimization | Diagnoser | [Chapter 16](#chapter-16-understand-why-a-pipeline-underperforms) |
| Optimization | Improver | [Chapter 17](#chapter-17-apply-an-improvement) |
| Optimization | Evolution History | [Chapter 18](#chapter-18-review-evolution-history) |
| Deployment | Deployment Center | [Chapter 19](#chapter-19-deploy-a-pipeline) |
| Deployment | Audit Logs | [Chapter 20](#chapter-20-review-audit-logs) |
| System | System Health | [Chapter 22](#chapter-22-check-system-health) |
| System | Settings | [Chapter 23](#chapter-23-configure-settings) |
| System | Help & Documentation | [Chapter 24](#chapter-24-find-help-and-documentation) |

[⬆ Back to Top](#table-of-contents)

---

# Appendix B: Understanding the Autonomous Improvement Loop

This is a conceptual guide, not a step-by-step procedure — it exists to explain the story behind
what you did in [Part 5 — Improve](#part-5--improve), not to introduce a new screen. If you
followed Chapters 16–18 with the Attention paper, you already walked through a version of this
loop yourself.

> **Note on the numbers below**: the example in this appendix is **illustrative**, not a real
> AutoRAG run. Treat every score as a placeholder standing in for whatever your own pipeline
> produces — do not expect to see exactly 0.61 → 0.82 on your own data.

> **Execution Model Clarification (added 07-Aug-2026, live-verified)**: this loop is a closed-loop
> optimization *lifecycle*, not a continuously running background process. The first half —
> Retrieval → Generation → Evaluation → Observer → Diagnoser → Improver — happens automatically
> within a single evaluation run, confirmed live via a real evaluation's `node_trace`. The second
> half (Create Pipeline v2, automatic re-evaluation, Compare, deployment recommendation) only
> happens when `auto_optimization_enabled` is true for your environment — see "When the loop does
> NOT run" below. Neither half runs on a timer or watches production traffic in the background;
> each run is triggered by an evaluation you (or the API) start.

### What the loop actually does

When a pipeline scores too low to deploy, AutoRAG doesn't just report the failure — it tries to
fix it automatically, evaluate the fix, and tell you whether the fix actually helped, without
you having to manually re-run anything:

```mermaid
flowchart TD
    A[Evaluate Pipeline v1] --> B{Deploy-eligible?}
    B -->|Yes| Z[Done -- no loop needed]
    B -->|No, and safe to retry| C[Observer]
    C --> D[Diagnoser: find root cause]
    D --> E[Improver: propose a fix]
    E --> F[Create immutable Pipeline v2]
    F --> G[Automatically evaluate v2]
    G --> H[Compare v1 vs v2]
    H --> I[Deployment recommendation]
```

### Illustrative example

**Before optimization — Pipeline v1**

| Metric | Value |
|---|---|
| Unified Score | 0.61 |
| Faithfulness | 0.84 |
| Context Recall | 0.58 |
| Deployment Decision | ❌ Not Ready |

**What AutoRAG detected**

- **Observer**: flagged low retrieval recall.
- **Diagnoser**: root cause — chunk size too large, Top-K too small, reranker disabled.
- **Improver**: generated Pipeline v2 with chunk size 1200 → 800, Top-K 5 → 10, reranker
  disabled → enabled.

**After automatic re-evaluation — Pipeline v2**

| Metric | v1 | v2 |
|---|---|---|
| Unified Score | 0.61 | 0.82 |
| Faithfulness | 0.84 | 0.88 |
| Context Recall | 0.58 | 0.79 |

**Deployment recommendation**: Deploy Pipeline v2 — improved quality, better retrieval, no
regression on any metric.

### When the loop does NOT run

The autonomous loop is not triggered for every evaluation — only when all of the following are
true:

- Unified Score falls below the retry threshold (below 0.70, per the gate table in
  [Chapter 1's Core Concepts](#core-concepts) — 0.70–0.84 routes to human approval instead,
  not the autonomous loop).
- Faithfulness still meets the minimum safety threshold (0.70) — a Faithfulness failure is a hard
  block, and AutoRAG does **not** attempt to auto-fix a hallucinating pipeline; it stops and
  requires a person to look at it.
- Automatic optimization is enabled for your environment.

If any of these aren't true, AutoRAG ends the evaluation without creating a new pipeline
version. If you evaluate a pipeline and never see a v2 appear, this is almost always why — check
[Chapter 14's gate table](#core-concepts) first to see which condition your run actually hit.

### How do I know it worked?

Rather than guessing, check these exact pages for real evidence:

| Evidence | Where to look |
|---|---|
| Pipeline v2 was created | [Evolution History](#chapter-18-review-evolution-history) |
| v2 was evaluated | [Evaluation Center](#chapter-14-read-the-evaluation-results) |
| v1 vs v2 comparison | [Evolution History](#chapter-18-review-evolution-history) |
| Why the loop made the changes it did | [Diagnoser](#chapter-16-understand-why-a-pipeline-underperforms) and [Improver](#chapter-17-apply-an-improvement) |
| Deployment recommendation | [Deployment Center](#chapter-19-deploy-a-pipeline) |

If any of these show nothing, the loop either hasn't run yet for that pipeline, or stopped early
for one of the reasons above — not a bug.

[⬆ Back to Top](#table-of-contents)
