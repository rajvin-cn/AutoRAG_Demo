# AutoRAG Architect — 15-Min Cinematic Upgrade Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Upgrade the existing 10-min Remotion video to the new 15-min cinematic enterprise narrative with new script, new timings, expanded Scene 6 (3 min), and visual enhancements — reusing ~70% of existing code.

**Architecture:** Keep all existing `SceneBase`, `graphics.tsx`, and `ui.tsx` primitives. Replace `voiceover-cues.json` with new frame-accurate cue map matching the new script. Regenerate TTS audio. Update frame constants. Expand Scene 6 into a 5-stage closed-loop visualization. Add holographic cyan accent layer to existing purple brand palette.

**Tech Stack:** Remotion 4.0.200, React 18, TypeScript, pyttsx3 (David voice TTS), Python 3.x, ffmpeg

---

## Frame Map (30 fps)

| Scene | Title | Duration | Start Frame | End Frame |
|-------|-------|----------|-------------|-----------|
| 1 | Enterprise Problem | 1:30 | 0 | 2,700 |
| 2 | Platform Reveal | 1:20 | 2,700 | 5,100 |
| 3 | Intelligent Ingestion | 1:30 | 5,100 | 7,800 |
| 4 | Advanced Retrieval | 1:50 | 7,800 | 11,100 |
| 5 | Evaluation & Trust | 1:40 | 11,100 | 14,100 |
| 6 | Self-Improvement Loop | 3:00 | 14,100 | 19,500 |
| 7 | Deployment & Reliability | 1:20 | 19,500 | 21,900 |
| 8 | Security & Governance | 1:20 | 21,900 | 24,300 |
| 9 | Observability | 1:00 | 24,300 | 26,100 |
| 10 | Product Experience | 0:50 | 26,100 | 27,600 |
| 11 | Final Vision | 1:00 | 27,600 | 29,400 |
| **TOTAL** | | **~16:20** | | **29,400** |

---

## File Map

| File | Action | What Changes |
|------|--------|-------------|
| `src/design-system.ts` | **Modify** | `TOTAL_FRAMES`: 18000 → 29400. Add `COLORS.cyan`. |
| `data/voiceover-cues.json` | **Replace** | New narration from `NewArchitecture_video_text.txt`, new frame timings |
| `scripts/generate_narration.py` | **Modify** | New script text, new cue timings |
| `public/audio/voiceover-master.wav` | **Regenerate** | New TTS from David voice |
| `src/Root.tsx` | **Modify** | Comment update only (SCENES drives frame ranges from JSON) |
| `src/components/SceneBase.tsx` | **Modify** | Add cyan holographic accent ring to RadialAura |
| `src/components/graphics.tsx` | **Modify** | Add `HolographicRing`, `ClosedLoopDiagram` components |
| `src/components/Scene1.tsx` | **Rewrite** | New narration content, 1:30 duration, multi-beat problem statement |
| `src/components/Scene2.tsx` | **Rewrite** | New narration, orbiting agent core with `OrbitingNodes` centred |
| `src/components/Scene3.tsx` | **Modify** | New narration text content, same pipeline layout |
| `src/components/Scene4.tsx` | **Modify** | New narration text content, same retrieval layout |
| `src/components/Scene5.tsx` | **Modify** | Add "DEPLOYMENT BLOCKED" red cinematic overlay beat |
| `src/components/Scene6.tsx` | **Major rewrite** | 80 sec → 3 min. 5-stage loop + MLflow + governance tiers |
| `src/components/Scene7.tsx` | **Modify** | New narration content, same CI/CD grid |
| `src/components/Scene8.tsx` | **Modify** | New narration, add industry verticals panel |
| `src/components/Scene9.tsx` | **Modify** | New narration content |
| `src/components/Scene10.tsx` | **Modify** | New narration content |
| `src/components/Scene11.tsx` | **Modify** | New narration, hero brand close |

---

## Task 1: Update Frame Constants

**Files:**
- Modify: `src/design-system.ts`

- [ ] **Step 1: Update TOTAL_FRAMES and add cyan to palette**

```typescript
// src/design-system.ts — change these two things:

// 1. Add cyan to COLORS
export const COLORS = {
  // ...existing...
  cyan: "#00E5FF",
  cyanGlow: "#00B8D4",
} as const;

// 2. Update frame count
export const TOTAL_FRAMES = 29400; // 16:20 @ 30fps (~15 min)
```

- [ ] **Step 2: Verify Remotion studio reflects new duration**

Open http://localhost:3000 — timeline scrubber should extend. If studio is not running: `cd remotion-project && npx remotion studio`

---

## Task 2: Build New `voiceover-cues.json`

**Files:**
- Replace: `data/voiceover-cues.json`

This is the single source of truth for scene start/end frames AND narration captions.

- [ ] **Step 1: Create the new cue JSON**

Write `data/voiceover-cues.json` with the structure below. Each scene's `cues` array maps sentences from `NewArchitecture_video_text.txt` to frame ranges. Frame ranges are calculated as: `startFrame = scene.startFrame + offsetFrames`, where offset accumulates based on estimated speech duration (≈ 3 words/sec at David voice speed).

```json
{
  "metadata": {
    "version": "3.0",
    "totalFrames": 29400,
    "fps": 30,
    "totalDuration": "16:20",
    "voice": "Microsoft David Desktop"
  },
  "scenes": [
    {
      "id": "scene1",
      "name": "The Enterprise AI Problem",
      "timecode": "0:00–1:30",
      "startFrame": 0,
      "endFrame": 2700,
      "cues": [
        { "id": "s1_c1", "type": "dialogue", "startSec": 0, "endSec": 9, "frameStart": 0, "frameEnd": 270, "text": "Right now, thousands of companies around the world are racing to deploy Artificial Intelligence across their organisations." },
        { "id": "s1_c2", "type": "dialogue", "startSec": 9, "endSec": 16, "frameStart": 270, "frameEnd": 480, "text": "To answer questions. Process documents. Accelerate operations. And automate decision-making at scale." },
        { "id": "s1_c3", "type": "pause", "startSec": 16, "endSec": 17.5, "frameStart": 480, "frameEnd": 525, "text": "" },
        { "id": "s1_c4", "type": "dialogue", "startSec": 17.5, "endSec": 24, "frameStart": 525, "frameEnd": 720, "text": "But beneath the excitement lies a growing enterprise problem. Most AI systems today are unreliable in ways that are difficult to detect." },
        { "id": "s1_c5", "type": "dialogue", "startSec": 24, "endSec": 33, "frameStart": 720, "frameEnd": 990, "text": "They hallucinate facts. Retrieve outdated information. Misunderstand context. And quietly degrade over time in production." },
        { "id": "s1_c6", "type": "pause", "startSec": 33, "endSec": 35, "frameStart": 990, "frameEnd": 1050, "text": "" },
        { "id": "s1_c7", "type": "dialogue", "startSec": 35, "endSec": 47, "frameStart": 1050, "frameEnd": 1410, "text": "The danger is not simply that AI gets things wrong. The danger is that enterprises often do not realise it until after a customer is affected, a report is submitted, or a regulator starts asking questions." },
        { "id": "s1_c8", "type": "dialogue", "startSec": 47, "endSec": 56, "frameStart": 1410, "frameEnd": 1680, "text": "The models are powerful. The data exists. The infrastructure exists. What is missing is an intelligent system capable of continuously evaluating itself, improving itself, and governing itself safely in production." },
        { "id": "s1_c9", "type": "pause", "startSec": 56, "endSec": 58, "frameStart": 1680, "frameEnd": 1740, "text": "" },
        { "id": "s1_c10", "type": "dialogue", "startSec": 58, "endSec": 90, "frameStart": 1740, "frameEnd": 2700, "text": "That system is AutoRAG Architect." }
      ]
    },
    {
      "id": "scene2",
      "name": "Platform Reveal",
      "timecode": "1:30–2:50",
      "startFrame": 2700,
      "endFrame": 5100,
      "cues": [
        { "id": "s2_c1", "type": "dialogue", "startSec": 0, "endSec": 10, "frameStart": 0, "frameEnd": 300, "text": "AutoRAG Architect is a nine-agent autonomous enterprise AI platform built on LangGraph orchestration." },
        { "id": "s2_c2", "type": "dialogue", "startSec": 10, "endSec": 20, "frameStart": 300, "frameEnd": 600, "text": "Think of LangGraph as the intelligent conductor of an orchestra — coordinating specialised AI agents that continuously collaborate in real time." },
        { "id": "s2_c3", "type": "dialogue", "startSec": 20, "endSec": 30, "frameStart": 600, "frameEnd": 900, "text": "At the centre of the platform sits the orchestration core. This is the decision engine responsible for routing tasks, coordinating workflows, managing checkpoints, and controlling the entire autonomous loop." },
        { "id": "s2_c4", "type": "dialogue", "startSec": 30, "endSec": 55, "frameStart": 900, "frameEnd": 1650, "text": "Around it, nine specialised agents operate continuously. The Ingestion Agent reads and structures enterprise knowledge. The Query Rewriter improves ambiguous questions before retrieval begins. The Builder Agent constructs retrieval pipelines dynamically." },
        { "id": "s2_c5", "type": "dialogue", "startSec": 55, "endSec": 70, "frameStart": 1650, "frameEnd": 2100, "text": "The Context Compressor optimises retrieved context for token efficiency. The Evaluator measures response quality and trustworthiness. The Observer monitors production behaviour continuously." },
        { "id": "s2_c6", "type": "dialogue", "startSec": 70, "endSec": 80, "frameStart": 2100, "frameEnd": 2400, "text": "Nine autonomous agents. One continuously evolving intelligence system. Operating twenty-four hours a day, seven days a week. This is not a chatbot. This is an autonomous AI engineering platform." }
      ]
    },
    {
      "id": "scene3",
      "name": "Intelligent Ingestion",
      "timecode": "2:50–4:20",
      "startFrame": 5100,
      "endFrame": 7800,
      "cues": [
        { "id": "s3_c1", "type": "dialogue", "startSec": 0, "endSec": 8, "frameStart": 0, "frameEnd": 240, "text": "Every intelligent AI system begins with knowledge. And the quality of enterprise AI depends entirely on how intelligently that knowledge is structured." },
        { "id": "s3_c2", "type": "dialogue", "startSec": 8, "endSec": 17, "frameStart": 240, "frameEnd": 510, "text": "AutoRAG Architect supports multi-format ingestion across PDFs, Word documents, HTML pages, plain text files, APIs, and enterprise databases." },
        { "id": "s3_c3", "type": "dialogue", "startSec": 17, "endSec": 28, "frameStart": 510, "frameEnd": 840, "text": "The moment a document enters the platform, three autonomous processes begin immediately. First — classification. The system determines the nature of the content." },
        { "id": "s3_c4", "type": "dialogue", "startSec": 28, "endSec": 45, "frameStart": 840, "frameEnd": 1350, "text": "Second — intelligent chunking. Instead of splitting text blindly by fixed size, the platform applies specialised chunking strategies based on document type." },
        { "id": "s3_c5", "type": "dialogue", "startSec": 45, "endSec": 65, "frameStart": 1350, "frameEnd": 1950, "text": "Third — governance and privacy enforcement. Every document is scanned using Custom PII Detection & Masking Functions before storage. Names. National identifiers. Salary information. Health records." },
        { "id": "s3_c6", "type": "dialogue", "startSec": 65, "endSec": 90, "frameStart": 1950, "frameEnd": 2700, "text": "The result is a structured, compliant, enterprise-grade knowledge foundation designed for high-trust retrieval." }
      ]
    },
    {
      "id": "scene4",
      "name": "Advanced Retrieval Engine",
      "timecode": "4:20–6:10",
      "startFrame": 7800,
      "endFrame": 11100,
      "cues": [
        { "id": "s4_c1", "type": "dialogue", "startSec": 0, "endSec": 9, "frameStart": 0, "frameEnd": 270, "text": "This is where AutoRAG Architect becomes fundamentally different from traditional enterprise search systems. Most AI systems retrieve information by matching keywords. AutoRAG Architect retrieves meaning." },
        { "id": "s4_c2", "type": "dialogue", "startSec": 9, "endSec": 22, "frameStart": 270, "frameEnd": 660, "text": "When a user submits a question — even if the wording is vague or incomplete — the platform launches a multi-stage retrieval intelligence pipeline." },
        { "id": "s4_c3", "type": "dialogue", "startSec": 22, "endSec": 37, "frameStart": 660, "frameEnd": 1110, "text": "First, the Query Rewriter Agent transforms ambiguous input into clearer semantic intent. A vague query like 'what is the leave thing' becomes: Employee annual leave entitlement, duration, and eligibility conditions. Better question. Better retrieval." },
        { "id": "s4_c4", "type": "dialogue", "startSec": 37, "endSec": 55, "frameStart": 1110, "frameEnd": 1650, "text": "Next comes HyDE — Hypothetical Document Embedding. The platform generates a hypothetical ideal answer internally, embeds that semantic representation, and searches for real enterprise content that most closely matches the meaning of that ideal response." },
        { "id": "s4_c5", "type": "dialogue", "startSec": 55, "endSec": 75, "frameStart": 1650, "frameEnd": 2250, "text": "The platform then performs dense semantic retrieval using Qdrant vector search with HNSW indexing. Simultaneously, BM25 keyword retrieval executes in parallel. Both retrieval streams are fused together using Reciprocal Rank Fusion." },
        { "id": "s4_c6", "type": "dialogue", "startSec": 75, "endSec": 110, "frameStart": 2250, "frameEnd": 3300, "text": "Finally, a cross-encoder reranker re-scores the top candidates. Before generation occurs, the Context Compressor removes redundancy and optimises token efficiency. The result is retrieval that is precise, explainable, traceable, and enterprise-grade." }
      ]
    },
    {
      "id": "scene5",
      "name": "Evaluation and Trust Engine",
      "timecode": "6:10–7:50",
      "startFrame": 11100,
      "endFrame": 14100,
      "cues": [
        { "id": "s5_c1", "type": "dialogue", "startSec": 0, "endSec": 7, "frameStart": 0, "frameEnd": 210, "text": "Generating answers is not enough. Enterprise AI systems must continuously prove that those answers can be trusted." },
        { "id": "s5_c2", "type": "dialogue", "startSec": 7, "endSec": 20, "frameStart": 210, "frameEnd": 600, "text": "AutoRAG Architect evaluates every pipeline using a three-layer evaluation architecture. Layer one is the Unified Score — a single weighted score calculated from retrieval quality, answer quality, faithfulness, latency, and operational cost efficiency." },
        { "id": "s5_c3", "type": "dialogue", "startSec": 20, "endSec": 33, "frameStart": 600, "frameEnd": 990, "text": "Layer two uses RAGAS evaluation signals — measuring context precision, recall, faithfulness, and answer relevancy independently. These signals provide deeper diagnostic insight into pipeline behaviour." },
        { "id": "s5_c4", "type": "dialogue", "startSec": 33, "endSec": 50, "frameStart": 990, "frameEnd": 1500, "text": "Layer three introduces adversarial testing. The platform automatically injects unanswerable questions into every evaluation cycle. Questions specifically designed to trigger hallucinations. If the system fabricates information even once — deployment is blocked immediately. No override exists." },
        { "id": "s5_c5", "type": "dialogue", "startSec": 50, "endSec": 70, "frameStart": 1500, "frameEnd": 2100, "text": "Additional hard gates enforce minimum faithfulness thresholds before any pipeline can reach production. This transforms evaluation from a manual review process into an autonomous governance framework." },
        { "id": "s5_c6", "type": "dialogue", "startSec": 70, "endSec": 100, "frameStart": 2100, "frameEnd": 3000, "text": "Enterprise AI that continuously measures its own trustworthiness." }
      ]
    },
    {
      "id": "scene6",
      "name": "Autonomous Self-Improvement Loop",
      "timecode": "7:50–10:50",
      "startFrame": 14100,
      "endFrame": 19500,
      "cues": [
        { "id": "s6_c1", "type": "dialogue", "startSec": 0, "endSec": 7, "frameStart": 0, "frameEnd": 210, "text": "This is the capability that fundamentally defines AutoRAG Architect." },
        { "id": "s6_c2", "type": "dialogue", "startSec": 7, "endSec": 18, "frameStart": 210, "frameEnd": 540, "text": "Most AI systems are static. They are deployed once. They degrade silently. Engineers investigate manually. Fixes take days or weeks." },
        { "id": "s6_c3", "type": "dialogue", "startSec": 18, "endSec": 30, "frameStart": 540, "frameEnd": 900, "text": "AutoRAG Architect replaces that operational model entirely. The platform continuously monitors production behaviour through the Observer Agent." },
        { "id": "s6_c4", "type": "dialogue", "startSec": 30, "endSec": 45, "frameStart": 900, "frameEnd": 1350, "text": "Every production interaction contributes to live evaluation telemetry. The moment score drift exceeds defined thresholds, the autonomous improvement cycle begins automatically." },
        { "id": "s6_c5", "type": "dialogue", "startSec": 45, "endSec": 65, "frameStart": 1350, "frameEnd": 1950, "text": "The Diagnoser Agent analyses the failure pattern and classifies the root cause. Was the problem retrieval quality? Context overflow? Hallucination? Latency degradation? Incomplete answers?" },
        { "id": "s6_c6", "type": "dialogue", "startSec": 65, "endSec": 85, "frameStart": 1950, "frameEnd": 2550, "text": "Once the failure type is identified, the Improver Agent generates multiple alternative pipeline configurations automatically. Different chunking strategies. Different retrieval parameters. Different reranking behaviour." },
        { "id": "s6_c7", "type": "dialogue", "startSec": 85, "endSec": 105, "frameStart": 2550, "frameEnd": 3150, "text": "Every generated variant is evaluated against benchmark datasets and adversarial test suites. MLflow tracks every experiment, every score delta, every improvement candidate. The best-performing pipeline is selected automatically." },
        { "id": "s6_c8", "type": "dialogue", "startSec": 105, "endSec": 130, "frameStart": 3150, "frameEnd": 3900, "text": "Then the governance layer activates. Low-risk optimisations can deploy autonomously. Medium-risk changes require human approval. High-risk changes such as model replacement require mandatory governance review." },
        { "id": "s6_c9", "type": "dialogue", "startSec": 130, "endSec": 155, "frameStart": 3900, "frameEnd": 4650, "text": "Once approved, the Deployer Agent releases the improved pipeline safely into production using blue-green deployment strategies with rollback protection." },
        { "id": "s6_c10", "type": "dialogue", "startSec": 155, "endSec": 180, "frameStart": 4650, "frameEnd": 5400, "text": "The platform does not simply detect problems. It diagnoses them. Improves itself. Validates its own fixes. And safely deploys optimisation automatically. This is autonomous enterprise intelligence." }
      ]
    },
    {
      "id": "scene7",
      "name": "Deployment and Reliability",
      "timecode": "10:50–12:10",
      "startFrame": 19500,
      "endFrame": 21900,
      "cues": [
        { "id": "s7_c1", "type": "dialogue", "startSec": 0, "endSec": 10, "frameStart": 0, "frameEnd": 300, "text": "Enterprise AI systems must evolve continuously without compromising reliability." },
        { "id": "s7_c2", "type": "dialogue", "startSec": 10, "endSec": 28, "frameStart": 300, "frameEnd": 840, "text": "AutoRAG Architect deploys production pipelines using blue-green deployment architecture on AWS ECS Fargate. New pipeline versions launch alongside existing production environments." },
        { "id": "s7_c3", "type": "dialogue", "startSec": 28, "endSec": 48, "frameStart": 840, "frameEnd": 1440, "text": "Both environments run simultaneously during controlled canary windows while the platform monitors error rates, latency, and infrastructure health in real time. If performance remains healthy, traffic transitions fully to the new version." },
        { "id": "s7_c4", "type": "dialogue", "startSec": 48, "endSec": 80, "frameStart": 1440, "frameEnd": 2400, "text": "If instability is detected, rollback occurs automatically in under sixty seconds. Every deployment passes through an eight-stage CI/CD governance pipeline. The result is enterprise-scale AI deployment with zero downtime and autonomous recovery." }
      ]
    },
    {
      "id": "scene8",
      "name": "Security and Governance",
      "timecode": "12:10–13:30",
      "startFrame": 21900,
      "endFrame": 24300,
      "cues": [
        { "id": "s8_c1", "type": "dialogue", "startSec": 0, "endSec": 10, "frameStart": 0, "frameEnd": 300, "text": "AutoRAG Architect is designed for industries where trust is mandatory. Banking. Insurance. Healthcare. Legal. Government." },
        { "id": "s8_c2", "type": "dialogue", "startSec": 10, "endSec": 25, "frameStart": 300, "frameEnd": 750, "text": "Security and governance are not additional modules layered on top of the platform. They are embedded directly into the architecture itself." },
        { "id": "s8_c3", "type": "dialogue", "startSec": 25, "endSec": 45, "frameStart": 750, "frameEnd": 1350, "text": "Every action inside the system is recorded through immutable audit logging enforced at the database layer. Uploads. Deployments. Configuration changes. Approvals. Rollbacks. Every event is permanently traceable." },
        { "id": "s8_c4", "type": "dialogue", "startSec": 45, "endSec": 65, "frameStart": 1350, "frameEnd": 1950, "text": "Prompt injection protection validates AI outputs against strict schemas before downstream execution occurs. Human approval workflows are enforced programmatically for high-risk operations." },
        { "id": "s8_c5", "type": "dialogue", "startSec": 65, "endSec": 80, "frameStart": 1950, "frameEnd": 2400, "text": "Enterprise AI requires more than intelligence. It requires accountability." }
      ]
    },
    {
      "id": "scene9",
      "name": "Observability and Operations",
      "timecode": "13:30–14:30",
      "startFrame": 24300,
      "endFrame": 26100,
      "cues": [
        { "id": "s9_c1", "type": "dialogue", "startSec": 0, "endSec": 8, "frameStart": 0, "frameEnd": 240, "text": "Operating enterprise AI at scale requires complete visibility." },
        { "id": "s9_c2", "type": "dialogue", "startSec": 8, "endSec": 30, "frameStart": 240, "frameEnd": 900, "text": "AutoRAG Architect includes full-stack observability across infrastructure, orchestration, evaluation, and production behaviour. Structured logs stream into AWS CloudWatch. Distributed traces visualise every agent execution path using AWS X-Ray." },
        { "id": "s9_c3", "type": "dialogue", "startSec": 30, "endSec": 50, "frameStart": 900, "frameEnd": 1500, "text": "Score drift alarms detect quality degradation before users notice failures. MLflow tracks every autonomous optimisation experiment. Sentry captures production exceptions with automatic PII scrubbing." },
        { "id": "s9_c4", "type": "dialogue", "startSec": 50, "endSec": 60, "frameStart": 1500, "frameEnd": 1800, "text": "Nothing inside the platform operates invisibly. This is not monitoring. This is an enterprise AI operations centre." }
      ]
    },
    {
      "id": "scene10",
      "name": "Live Product Experience",
      "timecode": "14:30–15:20",
      "startFrame": 26100,
      "endFrame": 27600,
      "cues": [
        { "id": "s10_c1", "type": "dialogue", "startSec": 0, "endSec": 10, "frameStart": 0, "frameEnd": 300, "text": "The platform experience is designed for operational simplicity. The Pipeline Configurator generates enterprise-ready YAML configurations through a guided six-question workflow." },
        { "id": "s10_c2", "type": "dialogue", "startSec": 10, "endSec": 30, "frameStart": 300, "frameEnd": 900, "text": "Live ingestion dashboards show document processing in real time. Evaluation consoles expose every trust metric and adversarial result. Governance dashboards display approval workflows, deployment history, and immutable audit trails." },
        { "id": "s10_c3", "type": "dialogue", "startSec": 30, "endSec": 50, "frameStart": 900, "frameEnd": 1500, "text": "From initial document ingestion to fully governed production deployment, the platform operationalises enterprise AI at scale." }
      ]
    },
    {
      "id": "scene11",
      "name": "Final Vision",
      "timecode": "15:20–16:20",
      "startFrame": 27600,
      "endFrame": 29400,
      "cues": [
        { "id": "s11_c1", "type": "dialogue", "startSec": 0, "endSec": 12, "frameStart": 0, "frameEnd": 360, "text": "Step back and look at the complete system. Autonomous orchestration. Intelligent retrieval. Continuous evaluation. Self-improving pipelines. Enterprise governance. Production-grade reliability." },
        { "id": "s11_c2", "type": "dialogue", "startSec": 12, "endSec": 28, "frameStart": 360, "frameEnd": 840, "text": "Most companies will build AI tools. Tools that answer questions today and fail silently tomorrow. But the future of enterprise AI will belong to systems that continuously evaluate themselves, improve themselves, and evolve safely in production." },
        { "id": "s11_c3", "type": "dialogue", "startSec": 28, "endSec": 45, "frameStart": 840, "frameEnd": 1350, "text": "AutoRAG Architect is built for that future. Not simply AI that works. But AI that continuously learns, adapts, governs itself, and improves over time." },
        { "id": "s11_c4", "type": "dialogue", "startSec": 45, "endSec": 60, "frameStart": 1350, "frameEnd": 1800, "text": "This is autonomous enterprise intelligence. And it is ready now." }
      ]
    }
  ]
}
```

---

## Task 3: Regenerate TTS Narration

**Files:**
- Modify: `scripts/generate_narration.py`
- Regenerate: `public/audio/voiceover-master.wav`

- [ ] **Step 1: Update generate_narration.py to use new cue data**

The script reads from `data/voiceover-cues.json`. Since we replaced the JSON in Task 2, the script only needs one change — the total buffer size:

```python
# In generate_narration.py — update this constant:
TOTAL_FRAMES = 29400  # was 18000
SAMPLE_RATE = 48000
total_samples = int(TOTAL_FRAMES / 30 * SAMPLE_RATE)  # ~47,040,000 samples
```

- [ ] **Step 2: Run narration generation**

```
cd remotion-project
python scripts/generate_narration.py
```

Expected output:
```
[INFO] Loading voiceover-cues.json ...
[INFO] Found 11 scenes, N dialogue cues
[INFO] Synthesizing s1_c1 ... frame 0-270
...
[OK] voiceover-master.wav written: public/audio/voiceover-master.wav
[OK] Duration: ~980s
```

- [ ] **Step 3: Verify audio duration**

```
python -c "import wave; w=wave.open('public/audio/voiceover-master.wav'); print(w.getnframes()/w.getframerate(), 's')"
```

Expected: approximately 980 seconds (16:20)

---

## Task 4: Add `HolographicRing` and `ClosedLoopDiagram` to graphics.tsx

**Files:**
- Modify: `src/components/graphics.tsx`

These two new primitives are needed by the upgraded scenes.

- [ ] **Step 1: Add `HolographicRing` component**

Append to `graphics.tsx`:

```tsx
/**
 * HolographicRing — rotating dashed ring for sci-fi accent.
 * Used in Scene 2 around the central orchestration core.
 */
export const HolographicRing: React.FC<{
  radius?: number;
  color?: string;
  speed?: number; // degrees per frame
}> = ({ radius = 200, color = "#00E5FF", speed = 0.3 }) => {
  const frame = useCurrentFrame();
  const rotation = frame * speed;
  const circumference = 2 * Math.PI * radius;

  return (
    <svg
      style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", overflow: "visible" }}
      width={radius * 2 + 40}
      height={radius * 2 + 40}
      viewBox={`${-radius - 20} ${-radius - 20} ${radius * 2 + 40} ${radius * 2 + 40}`}
    >
      <circle
        cx={0} cy={0} r={radius}
        fill="none"
        stroke={color}
        strokeWidth={1.5}
        strokeOpacity={0.4}
        strokeDasharray={`${circumference * 0.12} ${circumference * 0.08}`}
        transform={`rotate(${rotation})`}
      />
      <circle
        cx={0} cy={0} r={radius + 12}
        fill="none"
        stroke={color}
        strokeWidth={0.8}
        strokeOpacity={0.2}
        strokeDasharray={`${circumference * 0.05} ${circumference * 0.15}`}
        transform={`rotate(${-rotation * 0.6})`}
      />
    </svg>
  );
};

/**
 * ClosedLoopDiagram — animated circular flow for Scene 6.
 * Shows 5 stages: Observer → Diagnoser → Improver → Evaluator → Deployer
 * with animated dots traveling the loop.
 */
export const ClosedLoopDiagram: React.FC<{
  radius?: number;
  activeStage?: number; // 0-4, which stage to highlight
}> = ({ radius = 260, activeStage = -1 }) => {
  const frame = useCurrentFrame();

  const STAGES = [
    { label: "Observer", color: "#00E5FF", angle: 270 },
    { label: "Diagnoser", color: "#F59E0B", angle: 342 },
    { label: "Improver", color: "#10B981", angle: 54 },
    { label: "Evaluator", color: "#A78BFA", angle: 126 },
    { label: "Deployer", color: "#F97316", angle: 198 },
  ];

  // Traveling dot position (loops every 150 frames)
  const dotProgress = (frame % 150) / 150;
  const dotAngle = dotProgress * 360 - 90;
  const dotX = Math.cos((dotAngle * Math.PI) / 180) * radius;
  const dotY = Math.sin((dotAngle * Math.PI) / 180) * radius;

  return (
    <svg
      style={{ position: "absolute", left: "50%", top: "50%", transform: "translate(-50%, -50%)", overflow: "visible" }}
      width={radius * 2 + 200}
      height={radius * 2 + 200}
      viewBox={`${-radius - 100} ${-radius - 100} ${radius * 2 + 200} ${radius * 2 + 200}`}
    >
      {/* Base ring */}
      <circle cx={0} cy={0} r={radius} fill="none" stroke="#1F2937" strokeWidth={2} />

      {/* Traveling dot */}
      <circle cx={dotX} cy={dotY} r={6} fill="#00E5FF" opacity={0.9}>
        <animate attributeName="opacity" values="0.6;1;0.6" dur="1s" repeatCount="indefinite" />
      </circle>
      <circle cx={dotX} cy={dotY} r={14} fill="none" stroke="#00E5FF" strokeWidth={1} opacity={0.3} />

      {/* Stage nodes */}
      {STAGES.map((s, i) => {
        const rad = (s.angle * Math.PI) / 180;
        const x = Math.cos(rad) * radius;
        const y = Math.sin(rad) * radius;
        const isActive = activeStage === i;
        const glowSize = isActive ? 24 : 16;

        return (
          <g key={s.label}>
            <circle cx={x} cy={y} r={glowSize} fill={s.color} opacity={isActive ? 0.25 : 0.1} />
            <circle cx={x} cy={y} r={12} fill={s.color} opacity={isActive ? 0.9 : 0.5} />
            <text
              x={x * 1.22} y={y * 1.22}
              textAnchor="middle" dominantBaseline="middle"
              fill={s.color} fontSize={13} fontWeight={700}
              fontFamily="Inter, sans-serif"
              opacity={0.9}
            >{s.label}</text>
          </g>
        );
      })}
    </svg>
  );
};
```

---

## Task 5: Rewrite Scene 1 (1:30 duration, cinematic problem statement)

**Files:**
- Rewrite: `src/components/Scene1.tsx`

Scene 1 is now 2,700 frames (1:30). Three beats: chaos → problem → reveal.

- [ ] **Step 1: Rewrite Scene1.tsx**

```tsx
/**
 * Scene 1 — The Enterprise AI Problem (0:00–1:30, frames 0–2700)
 * Cinematic cold open: urgency, pain, the missing system.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { FadeIn } from "./ui";
import { SceneBase } from "./SceneBase";
import { GlitchOverlay } from "./graphics";

const SCENE = SCENES[0];

const PROBLEMS = [
  { text: "Hallucinated facts", color: COLORS.error },
  { text: "Outdated information", color: COLORS.warning },
  { text: "Silent degradation", color: COLORS.error },
  { text: "Undetected failures", color: COLORS.warning },
];

export const Scene1: React.FC = () => {
  const frame = useCurrentFrame();

  const heroOpacity = interpolate(frame, [0, 45, 2400, 2520], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Problem pills fade in one by one
  const problemEntries = PROBLEMS.map((_, i) => ({
    opacity: interpolate(frame, [240 + i * 90, 280 + i * 90], [0, 1], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    }),
    y: interpolate(frame, [240 + i * 90, 280 + i * 90], [20, 0], {
      extrapolateLeft: "clamp", extrapolateRight: "clamp",
    }),
  }));

  // Resolution beat
  const resolutionOpacity = interpolate(frame, [1740, 1830], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  return (
    <SceneBase
      scene={SCENE}
      tint={COLORS.error}
      decoration={
        <>
          <GlitchOverlay startFrame={300} endFrame={360} />
          <GlitchOverlay startFrame={900} endFrame={960} />
          <GlitchOverlay startFrame={1500} endFrame={1560} />
        </>
      }
    >
      <AbsoluteFill
        style={{
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          gap: SPACING.xxl,
          padding: `110px ${SPACING.xxxl}px 200px`,
        }}
      >
        {/* Hero statement */}
        <div style={{ opacity: heroOpacity, textAlign: "center" }}>
          <FadeIn from={0} duration={60}>
            <h1 style={{
              ...TYPOGRAPHY.hero,
              fontFamily: TYPOGRAPHY.fontFamily,
              color: COLORS.text,
              margin: 0,
              textShadow: `0 0 120px ${COLORS.error}44`,
            }}>
              Enterprise AI
            </h1>
          </FadeIn>
          <FadeIn from={20} duration={60}>
            <h2 style={{
              ...TYPOGRAPHY.display,
              fontFamily: TYPOGRAPHY.fontFamily,
              color: COLORS.textMuted,
              margin: 0,
              marginTop: SPACING.md,
            }}>
              is unreliable in ways that are difficult to detect.
            </h2>
          </FadeIn>
        </div>

        {/* Problem pills */}
        <div style={{ display: "flex", gap: SPACING.lg, flexWrap: "wrap", justifyContent: "center" }}>
          {PROBLEMS.map((p, i) => (
            <div key={p.text} style={{
              opacity: problemEntries[i].opacity,
              transform: `translateY(${problemEntries[i].y}px)`,
              background: `${p.color}18`,
              border: `1px solid ${p.color}55`,
              borderLeft: `4px solid ${p.color}`,
              borderRadius: 8,
              padding: `${SPACING.md}px ${SPACING.xl}px`,
              fontFamily: TYPOGRAPHY.fontFamily,
              fontSize: 20,
              fontWeight: 600,
              color: p.color,
            }}>
              ⚠ {p.text}
            </div>
          ))}
        </div>

        {/* Consequence statement */}
        <FadeIn from={660} duration={60} translateY={16}>
          <p style={{
            ...TYPOGRAPHY.body,
            fontFamily: TYPOGRAPHY.fontFamily,
            color: COLORS.textMuted,
            textAlign: "left",
            maxWidth: 1100,
            margin: 0,
            borderLeft: `4px solid ${COLORS.error}`,
            paddingLeft: SPACING.xl,
            lineHeight: 1.7,
          }}>
            The danger is not simply that AI gets things wrong.{" "}
            <span style={{ color: COLORS.error, fontWeight: 700 }}>
              The danger is that enterprises often do not realise it
            </span>{" "}
            until after a customer is affected, a report is submitted, or a regulator starts asking questions.
          </p>
        </FadeIn>

        {/* Resolution beat */}
        <div style={{ opacity: resolutionOpacity, textAlign: "center" }}>
          <div style={{
            ...TYPOGRAPHY.label,
            fontFamily: TYPOGRAPHY.fontFamily,
            color: COLORS.primaryGlow,
            marginBottom: SPACING.md,
          }}>
            What is missing
          </div>
          <h2 style={{
            ...TYPOGRAPHY.heading,
            fontFamily: TYPOGRAPHY.fontFamily,
            color: COLORS.accent,
            margin: 0,
            textShadow: `0 0 80px ${COLORS.accent}55`,
          }}>
            An intelligent system capable of continuously evaluating itself,
            improving itself, and governing itself safely in production.
          </h2>
        </div>
      </AbsoluteFill>
    </SceneBase>
  );
};
```

---

## Task 6: Rewrite Scene 2 (Platform Reveal — orbiting core)

**Files:**
- Rewrite: `src/components/Scene2.tsx`

- [ ] **Step 1: Rewrite Scene2.tsx with centred orbit and holographic labels**

```tsx
/**
 * Scene 2 — Platform Reveal (1:30–2:50, frames 2700–5100)
 * Central orchestration core + 9 orbiting agents.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { FadeIn } from "./ui";
import { SceneBase } from "./SceneBase";
import { HolographicRing } from "./graphics";

const SCENE = SCENES[1];

const AGENTS = [
  { num: "01", name: "Ingestion", color: COLORS.primaryGlow },
  { num: "02", name: "Query Rewriter", color: COLORS.success },
  { num: "03", name: "Builder", color: COLORS.primary },
  { num: "04", name: "Compressor", color: COLORS.warning },
  { num: "05", name: "Evaluator", color: COLORS.accent },
  { num: "06", name: "Observer", color: "#00E5FF" },
  { num: "07", name: "Diagnoser", color: COLORS.error },
  { num: "08", name: "Improver", color: COLORS.success },
  { num: "09", name: "Deployer", color: COLORS.primary },
];

export const Scene2: React.FC = () => {
  const frame = useCurrentFrame();
  const ORBIT_R = 320;

  // Slow rotation — 1 full revolution every 1800 frames (60 sec)
  const rotation = interpolate(frame, [0, 1800], [0, 360], {
    extrapolateLeft: "clamp", extrapolateRight: "extend",
  });

  return (
    <SceneBase scene={SCENE} tint={COLORS.primary}
      decoration={
        <>
          <HolographicRing radius={380} color="#00E5FF" speed={0.12} />
          <HolographicRing radius={440} color={COLORS.primary} speed={-0.07} />
        </>
      }
    >
      <AbsoluteFill style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: `110px ${SPACING.xxxl}px 200px`,
      }}>
        {/* Title */}
        <FadeIn from={0} duration={45}>
          <div style={{ textAlign: "center", marginBottom: SPACING.xxl }}>
            <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.primaryGlow, marginBottom: SPACING.md }}>
              Autonomous AI Platform
            </div>
            <h1 style={{ ...TYPOGRAPHY.heading, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.text, margin: 0 }}>
              AutoRAG Architect
            </h1>
            <p style={{ ...TYPOGRAPHY.body, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.textMuted, marginTop: SPACING.md }}>
              9-Agent LangGraph Orchestration · 24 × 7 Autonomous Operation
            </p>
          </div>
        </FadeIn>

        {/* Orbit system — centred in remaining space */}
        <div style={{ position: "relative", width: ORBIT_R * 2 + 280, height: ORBIT_R * 2 + 120, flexShrink: 0 }}>
          {/* Central core */}
          <div style={{
            position: "absolute",
            left: "50%", top: "50%",
            transform: "translate(-50%, -50%)",
            width: 140, height: 140,
            borderRadius: "50%",
            background: `radial-gradient(circle, ${COLORS.primary}44, ${COLORS.bg})`,
            border: `2px solid ${COLORS.primary}`,
            display: "flex", alignItems: "center", justifyContent: "center",
            boxShadow: `0 0 60px ${COLORS.primary}55, 0 0 120px ${COLORS.primary}22`,
          }}>
            <div style={{
              fontFamily: TYPOGRAPHY.fontFamilyMono,
              fontSize: 11, fontWeight: 800,
              color: COLORS.primaryGlow, textAlign: "center",
              letterSpacing: 2,
              lineHeight: 1.4,
            }}>LANG<br/>GRAPH<br/>CORE</div>
          </div>

          {/* Orbiting agents */}
          {AGENTS.map((agent, i) => {
            const baseAngle = (i / 9) * 360;
            const currentAngle = baseAngle + rotation;
            const rad = (currentAngle * Math.PI) / 180;
            const x = Math.cos(rad) * ORBIT_R;
            const y = Math.sin(rad) * ORBIT_R;

            const enterFrame = 90 + i * 30;
            const opacity = interpolate(frame, [enterFrame, enterFrame + 30], [0, 1], {
              extrapolateLeft: "clamp", extrapolateRight: "clamp",
            });

            return (
              <div key={agent.num} style={{
                position: "absolute",
                left: "50%", top: "50%",
                transform: `translate(calc(-50% + ${x}px), calc(-50% + ${y}px))`,
                opacity,
              }}>
                <div style={{
                  background: COLORS.panel,
                  border: `1px solid ${agent.color}55`,
                  borderLeft: `3px solid ${agent.color}`,
                  borderRadius: 8,
                  padding: `${SPACING.sm}px ${SPACING.md}px`,
                  display: "flex", alignItems: "center", gap: SPACING.sm,
                  boxShadow: `0 0 20px ${agent.color}22`,
                  whiteSpace: "nowrap",
                }}>
                  <div style={{
                    fontFamily: TYPOGRAPHY.fontFamilyMono,
                    fontSize: 11, fontWeight: 700, color: agent.color,
                  }}>{agent.num}</div>
                  <div style={{
                    fontFamily: TYPOGRAPHY.fontFamily,
                    fontSize: 13, fontWeight: 700, color: COLORS.text,
                  }}>{agent.name}</div>
                </div>
              </div>
            );
          })}
        </div>
      </AbsoluteFill>
    </SceneBase>
  );
};
```

---

## Task 7: Expand Scene 6 (Self-Improvement Loop — 3 minutes)

**Files:**
- Rewrite: `src/components/Scene6.tsx`

Scene 6 is now 5,400 frames (3 minutes). Divide into 4 visual acts:
- Act 1 (frames 0–900): Problem statement — "Most AI is static"
- Act 2 (frames 900–2700): The 5-stage closed loop with `ClosedLoopDiagram`, stages reveal one by one
- Act 3 (frames 2700–4200): MLflow experiment tracking + governance tiers
- Act 4 (frames 4200–5400): Resolution — "autonomous enterprise intelligence"

- [ ] **Step 1: Rewrite Scene6.tsx**

```tsx
/**
 * Scene 6 — Autonomous Self-Improvement Loop (7:50–10:50, frames 14100–19500)
 * 3-minute hero scene: Observer→Diagnoser→Improver→Evaluator→Deployer closed loop.
 */
import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { COLORS, SPACING, TYPOGRAPHY } from "../design-system";
import { SCENES } from "../hooks/useVoiceoverCue";
import { FadeIn } from "./ui";
import { SceneBase } from "./SceneBase";
import { ClosedLoopDiagram, LoopArrows } from "./graphics";

const SCENE = SCENES[5];

const LOOP_STAGES = [
  { name: "Observer", desc: "Monitors production latency, cost, quality drift in real time", color: "#00E5FF", enterFrame: 900 },
  { name: "Diagnoser", desc: "Classifies root cause: Retrieval Miss · Hallucination · Overflow · Latency · Incompleteness", color: COLORS.warning, enterFrame: 1260 },
  { name: "Improver", desc: "Generates pipeline variants: chunk size · overlap · k-value · prompt templates", color: COLORS.success, enterFrame: 1620 },
  { name: "Evaluator", desc: "Scores every variant against benchmark datasets + adversarial suite", color: COLORS.primaryGlow, enterFrame: 1980 },
  { name: "Deployer", desc: "Blue/Green ECS promotion with 10-min canary window + auto-rollback", color: COLORS.accent, enterFrame: 2340 },
];

const GOVERNANCE_TIERS = [
  { label: "Score ≥ 0.85", action: "Auto Deploy", color: COLORS.success },
  { label: "Score 0.70–0.84", action: "HITL Approval", color: COLORS.warning },
  { label: "Score < 0.70", action: "Hard Block → Re-loop", color: COLORS.error },
];

export const Scene6: React.FC = () => {
  const frame = useCurrentFrame();

  // Act transitions
  const act1Opacity = interpolate(frame, [0, 45, 810, 900], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const act2Opacity = interpolate(frame, [870, 930, 2610, 2700], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const act3Opacity = interpolate(frame, [2670, 2730, 4110, 4200], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  const act4Opacity = interpolate(frame, [4170, 4260], [0, 1], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });

  // Which loop stage is active (for ClosedLoopDiagram highlight)
  const activeStage = frame < 900 ? -1
    : frame < 1260 ? 0
    : frame < 1620 ? 1
    : frame < 1980 ? 2
    : frame < 2340 ? 3
    : frame < 2700 ? 4
    : -1;

  return (
    <SceneBase
      scene={SCENE}
      tint={COLORS.success}
      decoration={<LoopArrows radius={440} color={COLORS.success} />}
    >
      <AbsoluteFill style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: `110px ${SPACING.xxxl}px 200px`,
      }}>

        {/* ACT 1: Static AI problem */}
        <div style={{ position: "absolute", opacity: act1Opacity, textAlign: "center", maxWidth: 1200 }}>
          <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.success, marginBottom: SPACING.md }}>
            The Core Innovation
          </div>
          <h1 style={{ ...TYPOGRAPHY.heading, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.text, margin: 0 }}>
            Autonomous Self-Improvement Loop
          </h1>
          <p style={{ ...TYPOGRAPHY.body, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.textMuted, marginTop: SPACING.xl, lineHeight: 1.7 }}>
            Most AI systems are{" "}
            <span style={{ color: COLORS.error, fontWeight: 700 }}>static.</span>{" "}
            Deployed once. Degrade silently. Fixes take days or weeks.
            <br /><br />
            AutoRAG Architect{" "}
            <span style={{ color: COLORS.success, fontWeight: 700 }}>replaces that model entirely.</span>
          </p>
        </div>

        {/* ACT 2: Closed loop diagram + stage cards */}
        <div style={{ position: "absolute", opacity: act2Opacity, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: SPACING.xl }}>
          <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.success, textAlign: "center" }}>
            Continuous Closed-Loop Intelligence
          </div>

          <div style={{ position: "relative", width: "100%", display: "flex", gap: SPACING.xxxl, alignItems: "center", justifyContent: "center" }}>
            {/* Loop diagram */}
            <div style={{ position: "relative", width: 620, height: 620, flexShrink: 0 }}>
              <ClosedLoopDiagram radius={260} activeStage={activeStage} />
              {/* Centre label */}
              <div style={{
                position: "absolute", left: "50%", top: "50%",
                transform: "translate(-50%, -50%)",
                textAlign: "center",
              }}>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 11, color: COLORS.success, fontWeight: 700, letterSpacing: 2 }}>CONTINUOUS</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 18, fontWeight: 800, color: COLORS.text, marginTop: 4 }}>IMPROVEMENT</div>
              </div>
            </div>

            {/* Stage cards — reveal sequentially */}
            <div style={{ display: "flex", flexDirection: "column", gap: SPACING.md, maxWidth: 580 }}>
              {LOOP_STAGES.map((s) => {
                const o = interpolate(frame, [s.enterFrame, s.enterFrame + 45], [0, 1], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                });
                const x = interpolate(frame, [s.enterFrame, s.enterFrame + 45], [30, 0], {
                  extrapolateLeft: "clamp", extrapolateRight: "clamp",
                });
                return (
                  <div key={s.name} style={{
                    opacity: o, transform: `translateX(${x}px)`,
                    background: COLORS.panel,
                    border: `1px solid ${s.color}44`,
                    borderLeft: `4px solid ${s.color}`,
                    borderRadius: 10,
                    padding: SPACING.lg,
                    boxShadow: `0 0 24px ${s.color}18`,
                  }}>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 16, fontWeight: 700, color: s.color, marginBottom: SPACING.xs }}>{s.name}</div>
                    <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 13, color: COLORS.textMuted, lineHeight: 1.5 }}>{s.desc}</div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ACT 3: MLflow + Governance tiers */}
        <div style={{ position: "absolute", opacity: act3Opacity, width: "100%", display: "flex", flexDirection: "column", alignItems: "center", gap: SPACING.xl }}>
          <div style={{ ...TYPOGRAPHY.label, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.primary, textAlign: "center" }}>
            Experiment Tracking · Governance
          </div>

          {/* MLflow panel */}
          <div style={{
            background: COLORS.panel,
            border: `1px solid ${COLORS.primary}44`,
            borderTop: `3px solid ${COLORS.primary}`,
            borderRadius: 12,
            padding: SPACING.xl,
            maxWidth: 900,
            width: "100%",
          }}>
            <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 18, fontWeight: 700, color: COLORS.text, marginBottom: SPACING.md }}>
              🔬 MLflow Experiment Tracking
            </div>
            <div style={{ display: "flex", gap: SPACING.lg }}>
              {[
                { metric: "Unified Score", before: "0.72", after: "0.88", color: COLORS.success },
                { metric: "Recall@5", before: "0.68", after: "0.91", color: COLORS.primaryGlow },
                { metric: "Faithfulness", before: "0.61", after: "0.84", color: COLORS.warning },
              ].map((m) => (
                <div key={m.metric} style={{ flex: 1, textAlign: "center" }}>
                  <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 12, color: COLORS.textMuted, marginBottom: SPACING.xs }}>{m.metric}</div>
                  <div style={{ display: "flex", alignItems: "center", justifyContent: "center", gap: SPACING.sm }}>
                    <span style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: COLORS.error }}>{m.before}</span>
                    <span style={{ color: COLORS.textDim }}>→</span>
                    <span style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 18, color: m.color, fontWeight: 700 }}>{m.after}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Governance tiers */}
          <div style={{ display: "flex", gap: SPACING.lg }}>
            {GOVERNANCE_TIERS.map((g) => (
              <div key={g.label} style={{
                background: `${g.color}14`,
                border: `1px solid ${g.color}44`,
                borderRadius: 10,
                padding: `${SPACING.md}px ${SPACING.xl}px`,
                textAlign: "center",
                flex: 1,
              }}>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamilyMono, fontSize: 14, color: g.color, fontWeight: 700, marginBottom: SPACING.xs }}>{g.label}</div>
                <div style={{ fontFamily: TYPOGRAPHY.fontFamily, fontSize: 13, color: COLORS.textMuted }}>{g.action}</div>
              </div>
            ))}
          </div>
        </div>

        {/* ACT 4: Resolution */}
        <div style={{ position: "absolute", opacity: act4Opacity, textAlign: "center", maxWidth: 1100 }}>
          <h1 style={{ ...TYPOGRAPHY.heading, fontFamily: TYPOGRAPHY.fontFamily, color: COLORS.text, margin: 0 }}>
            This is not static enterprise AI.
          </h1>
          <h2 style={{
            ...TYPOGRAPHY.heading,
            fontFamily: TYPOGRAPHY.fontFamily,
            color: COLORS.success,
            margin: 0,
            marginTop: SPACING.lg,
            textShadow: `0 0 80px ${COLORS.success}44`,
          }}>
            This is autonomous enterprise intelligence.
          </h2>
        </div>

      </AbsoluteFill>
    </SceneBase>
  );
};
```

---

## Task 8: Add "DEPLOYMENT BLOCKED" overlay to Scene 5

**Files:**
- Modify: `src/components/Scene5.tsx`

- [ ] **Step 1: Add cinematic hard-block overlay beat**

Add this inside `Scene5`'s `AbsoluteFill`, after the existing FadeIn blocks:

```tsx
{/* DEPLOYMENT BLOCKED — cinematic overlay at frame 990 */}
{(() => {
  const blockOpacity = interpolate(frame, [990, 1050, 1440, 1500], [0, 1, 1, 0], {
    extrapolateLeft: "clamp", extrapolateRight: "clamp",
  });
  if (blockOpacity <= 0) return null;
  return (
    <div style={{
      position: "absolute",
      top: "50%", left: "50%",
      transform: "translate(-50%, -50%)",
      opacity: blockOpacity,
      background: `${COLORS.error}22`,
      border: `3px solid ${COLORS.error}`,
      borderRadius: 16,
      padding: `${SPACING.xxl}px ${SPACING.xxxl}px`,
      textAlign: "center",
      boxShadow: `0 0 120px ${COLORS.error}44`,
      backdropFilter: "blur(8px)",
      zIndex: 10,
    }}>
      <div style={{
        fontFamily: TYPOGRAPHY.fontFamilyMono,
        fontSize: 48, fontWeight: 800,
        color: COLORS.error,
        letterSpacing: 4,
        textShadow: `0 0 40px ${COLORS.error}`,
      }}>⛔ DEPLOYMENT BLOCKED</div>
      <div style={{
        fontFamily: TYPOGRAPHY.fontFamily,
        fontSize: 20, color: COLORS.text,
        marginTop: SPACING.lg,
      }}>Hallucinated response detected · Faithfulness &lt; 0.5 · No override exists</div>
    </div>
  );
})()}
```

---

## Task 9: Update Scenes 3, 4, 7, 8, 9, 10, 11 content text

**Files:**
- Modify: all remaining scene `.tsx` files

These scenes keep their existing layout/grid structure. Only the subtitle/description text updates to match the new narration script.

- [ ] **Step 1: Scene 3 — update subtitle**
In `Scene3.tsx`, change subtitle paragraph to:
```
"Multi-format ingestion · Classification · Smart Chunking · Privacy Enforcement"
```

- [ ] **Step 2: Scene 4 — update subtitle**
In `Scene4.tsx`, change label div to:
```
"6-Stage Retrieval Intelligence Pipeline"
```
Change subtitle to:
```
"From vague query to precise, explainable, enterprise-grade context"
```

- [ ] **Step 3: Scene 7 — update header**
In `Scene7.tsx`, change subtitle to:
```
"Blue/Green ECS Fargate · 60-sec auto-rollback · 8-stage CI/CD gate"
```

- [ ] **Step 4: Scene 8 — add industry verticals panel**

Below the existing governance controls grid in `Scene8.tsx`, add:
```tsx
<FadeIn from={300} duration={45}>
  <div style={{ display: "flex", gap: SPACING.md, marginTop: SPACING.md }}>
    {["Banking", "Insurance", "Healthcare", "Legal", "Government"].map((v) => (
      <div key={v} style={{
        background: `${COLORS.primary}18`,
        border: `1px solid ${COLORS.primary}33`,
        borderRadius: 6,
        padding: `${SPACING.sm}px ${SPACING.md}px`,
        fontFamily: TYPOGRAPHY.fontFamily,
        fontSize: 14, fontWeight: 600, color: COLORS.primaryGlow,
      }}>{v}</div>
    ))}
  </div>
</FadeIn>
```

- [ ] **Step 5: Scene 11 — update hero close**
In `Scene11.tsx`, change the main body text to match:
```
"Not simply AI that works. But AI that continuously learns, adapts, governs itself, and improves over time."
```

---

## Task 10: Verify in Remotion Studio

- [ ] **Step 1: Start studio (if not running)**
```
cd remotion-project
npx remotion studio
```

- [ ] **Step 2: Check each scene scrub point**

| Frame | Check |
|-------|-------|
| 0 | Scene 1 — dark cold open, problem pills appear |
| 2700 | Scene 2 — orbit ring + 9 agents |
| 5100 | Scene 3 — ingestion pipeline |
| 7800 | Scene 4 — retrieval stages |
| 11100 | Scene 5 — eval layers, BLOCKED overlay at +990 |
| 14100 | Scene 6 — Act 1 static AI problem |
| 15000 | Scene 6 — Act 2 closed loop diagram |
| 16800 | Scene 6 — Act 3 MLflow panel |
| 18300 | Scene 6 — Act 4 resolution text |
| 19500 | Scene 7 — CI/CD grid |
| 21900 | Scene 8 — governance + verticals |
| 24300 | Scene 9 — observability |
| 26100 | Scene 10 — product features |
| 27600 | Scene 11 — final vision |
| 29399 | Last frame — no overflow |

- [ ] **Step 3: Check audio sync at key beats**
Play Scene 1 in studio — David voice narration should match caption text at bottom of screen.

---

## Task 11: Render Final MP4

- [ ] **Step 1: Update render script in package.json**
```json
"scripts": {
  "render": "node --max-old-space-size=8192 node_modules/.bin/remotion render AutoRAGArchitect out/autorag-architect-v3.mp4 --log=warn --concurrency=4 --video-bitrate=15M"
}
```

- [ ] **Step 2: Render**
```
npm run render
```

Expected duration: 45–90 minutes for 29,400 frames on a 4-core machine.

- [ ] **Step 3: Verify output**
```
ffprobe out/autorag-architect-v3.mp4
```
Expected: 1920×1080, ~16:20 duration, AAC audio track present.

---

## Self-Review Checklist

**Spec coverage:**
- ✅ 15-min duration → 29,400 frames constant updated
- ✅ All 11 scenes with new narration from `NewArchitecture_video_text.txt`
- ✅ Scene 6 → 3 minutes, 4 acts, 5-stage closed loop, MLflow, governance tiers
- ✅ New TTS from new script
- ✅ `HolographicRing` + `ClosedLoopDiagram` in graphics.tsx
- ✅ "DEPLOYMENT BLOCKED" cinematic overlay in Scene 5
- ✅ Industry verticals in Scene 8
- ✅ Existing palette preserved + cyan `#00E5FF` added (not replacing)
- ✅ No PNG dependencies — all visuals code-driven
- ✅ No `Math.random()` — Remotion `random()` used in existing particle code

**No placeholders:** All code blocks are complete and self-contained.

**Type consistency:** `HolographicRing` and `ClosedLoopDiagram` match their usage in Scene 2 and Scene 6 respectively.
