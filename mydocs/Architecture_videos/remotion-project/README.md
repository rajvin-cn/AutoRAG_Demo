# AutoRAG Architect — 10-Minute Architecture Video

**Remotion project: Full HD (1920×1080) · 18,000 frames · 30fps · 11 scenes**

---

## 📁 Where Files Are Saved

```
remotion-project/         ← THIS PROJECT (current directory)
├── data/
│   └── voiceover-cues.json        ← 11 scenes, 187 cues (auto-extracted)
├── public/
│   ├── audio/
│   │   └── voiceover-master.wav   ← drop your recording HERE (or auto-generate below)
│   └── images/
│       ├── Scene1.png … Scene11.png
│       └── AutoRAG-HLD.png
├── scripts/
│   ├── extract_cues.py            ← extracts narration JSON from docx
│   └── generate_narration.py      ← pyttsx3 TTS narration generator
└── src/
    ├── index.ts
    ├── Root.tsx                   ← registers Composition (11 scenes)
    ├── design-system.ts
    ├── utils/timing.ts
    ├── hooks/useVoiceoverCue.ts
    └── components/
        ├── ui.tsx                 ← shared: SceneShell, FadeIn, NarrationCaption…
        ├── SceneBase.tsx          ← per-scene wrapper with PNG bg + lower-third
        └── Scene1.tsx … Scene11.tsx
```

---

## 🚀 Quick Start (5 steps)

### Step 1 — Install dependencies

```bash
cd remotion-project
npm install
```

### Step 2 — Generate narration audio

**Option A — Use your own voice recording (recommended for best quality):**
```
Record yourself reading the narration cues in data/voiceover-cues.json.
Save as: public/audio/voiceover-master.wav (48kHz, 16-bit, mono)
```

**Option B — Auto-generate with Windows TTS (pyttsx3):**
```bash
pip install pyttsx3
python scripts/generate_narration.py

# Options:
python scripts/generate_narration.py --rate 160     # faster speech
python scripts/generate_narration.py --voice 1      # try alternate voice
python scripts/generate_narration.py --dry-run      # preview cue plan
```

> **Voice sample?** If you have a ~1-min recording of your voice, you can use
> ElevenLabs voice cloning to get professional narration in your voice.
> See the ElevenLabs section below.

### Step 3 — Preview in Remotion Studio

```bash
npx remotion studio
# Opens http://localhost:3000
# Scrub the timeline, jump to any frame, test audio sync
```

Jump to a specific scene:
```bash
npx remotion studio --frame 1200   # Scene 2 start
npx remotion studio --frame 3900   # Scene 4 start (Retrieval Engine)
npx remotion studio --frame 7800   # Scene 6 start (Self-Improvement Loop)
```

### Step 4 — Render (local)

```bash
# Full 10-minute render (takes ~30–90 min locally)
npm run build

# Quick preview (first 30 seconds)
npm run build:preview
```

### Step 5 — Fast render with Lambda (recommended for full video)

```bash
npm install @remotion/lambda
npx remotion lambda deploy
npx remotion lambda render src/index.ts AutoRAGArchitect \
  --codec h264 --pixel-format yuv420p --region us-east-1
```

Lambda cuts full 10-min render from hours → ~12 minutes.

---

## 🎬 Scene Map

| Scene | Title | Frames | Time |
|-------|-------|--------|------|
| 1 | Opening Vision | 0–1200 | 0:00–0:40 |
| 2 | Platform Reveal | 1200–2400 | 0:40–1:20 |
| 3 | Ingestion Architecture | 2400–3900 | 1:20–2:10 |
| 4 | Retrieval Engine | 3900–6000 | 2:10–3:20 |
| 5 | Evaluation System | 6000–7800 | 3:20–4:20 |
| 6 | Self-Improvement Loop | 7800–10200 | 4:20–5:40 |
| 7 | Deployment Architecture | 10200–12000 | 5:40–6:40 |
| 8 | Security & Governance | 12000–13500 | 6:40–7:30 |
| 9 | Observability & Monitoring | 13500–15000 | 7:30–8:20 |
| 10 | Live Product Experience | 15000–16500 | 8:20–9:10 |
| 11 | Final Ending | 16500–18000 | 9:10–10:00 |

---

## 🎙 Narration Cue Map

All 187 narration cues with exact frame timings are in `data/voiceover-cues.json`.

Each cue has:
```json
{ "id": "s1-c1", "startSec": 0.0, "endSec": 3.0,
  "text": "Enterprise AI today is fragmented.",
  "frameStart": 0, "frameEnd": 90,
  "type": "dialogue", "visualHint": "fadeInUp" }
```

Cues are automatically wired into:
- **Remotion** — via `useVoiceoverCue.ts` hook → lower-third captions
- **TTS** — via `generate_narration.py` → audio WAV

---

## 🗣 Using Your Voice (ElevenLabs)

If you have a 1-minute voice sample and an ElevenLabs API key:

```python
# scripts/generate_elevenlabs.py (create this yourself)
import requests, json

ELEVENLABS_API_KEY = "your_key_here"

# 1. Create voice clone (one-time)
# Upload your sample at: https://elevenlabs.io/voice-lab

# 2. Generate each cue (already batched by scene in voiceover-cues.json)
cues = json.load(open("data/voiceover-cues.json"))
```

Or just record yourself reading `data/voiceover-cues.json` → export as WAV.

---

## 🔧 Extending a Scene

Each scene component (`src/components/Scene*.tsx`) uses `SceneBase` which gives:
- Scene reference PNG as background
- Animated header bar (brand + scene name + timecode)
- Lower-third narration caption (auto-driven by cue map)
- Scene fade in/out at boundaries

To add richer visuals to a scene, open `remotion-prompt.md` (in the parent
`Architecture_videos/` folder) — it has the full per-scene animation spec
with TSX pseudocode for particles, data streams, animated diagrams, etc.

---

## 📦 Post-Render Audio Merge (if needed)

If rendering without embedded audio:
```bash
ffmpeg -i out/AutoRAGArchitect.mp4 -i public/audio/voiceover-master.wav \
  -filter_complex "[0:a][1:a]amix=inputs=2:weights=0.3 1" \
  -c:v copy final.mp4
```

---

## 🛑 Troubleshooting

| Issue | Fix |
|-------|-----|
| `Audio` component silent | Verify `public/audio/voiceover-master.wav` exists and is 48kHz WAV |
| Text not rendering | Font fallback to system sans-serif — normal for Studio preview |
| Studio hangs | Node 18+ required; try `--concurrency 1` |
| Render at 99% hangs | RAM limit — render scene chunks separately (frames 0–6000, then 6000–12000, etc.) |
| pyttsx3 no audio | Windows: ensure a TTS voice is installed in `Settings → Time & Language → Speech` |

---

## 👥 Credits

**Project Leads:** Mahesh Kumar · Bhavesh Patel  
**Mentor:** Vikas Kumar  
**Guide:** Sudhanshu Kumar, Euron Consulting  
**Version:** AutoRAG Architect v2.4 · 9-Agent Loop · Closed-loop RAG
