# AutoRAG Architect — Remotion Video Changelog

> Project: 13-scene programmatic architecture video
> Stack: Remotion 4.0 · React · TypeScript · 1920×1080 · 30fps
> Audio: `*_padded.wav` files (1s / 30-frame silence prepended)

---

## Session 3 — 2026-05-24

### Scene 6 — Self-Improvement Loop
- **Fixed**: `FADE = 45` → `FADE = 18` (was causing 1.5s act bleed-through where two acts were simultaneously visible)
- **Removed**: `LoopArrows` import and usage (was cluttering the background)
- **Redesigned**: Act 9 replaced clumsy pentagon SVG with horizontal pipeline row of 5 cards: OBS → DX → IMP → EVAL → DPLY with connector arrows and a traveling animated packet dot

### Scene 2 — 9-Agent Platform
- **Redesigned**: Complete rewrite of the ring+grid section (frames 960–2040)
- **Fixed**: LangGraph core circle moved to left panel (400px wide) centered at `RING_CX=200, RING_CY=420`
- **Fixed**: Agent angles were duplicated (270°≡−90°, −150°≡210°) — replaced with evenly distributed 40° spacing: −90, −50, −10, 30, 70, 110, 150, 190, 230
- **Added**: Right panel 3×3 grid showing all 9 agent cards simultaneously; active card highlighted with accent bar + staggered tags
- **Fixed**: Grid cards were being cut off — container now uses `position:absolute, top:92, bottom:148` with `height:"100%", minHeight:0` on grid
- **Fixed**: SVG lacked `viewBox` — added `viewBox="0 0 400 840"` for correct coordinate space
- **Fixed**: Audio tag missing `startFrom={0} volume={1}`

### Scene 8 — Evaluation Stack
- **Fixed**: Audio tag missing `startFrom={0} volume={1}`
- **Fixed**: Body font sizes below 22px minimum — bumped: 16px→20px, 17px→21px, 19px→23px

### Scene 11 — Deployment & Governance
- **Fixed**: Audio tag missing `startFrom={0} volume={1}`
- **Fixed**: Banner labels 15px→20px, metric row labels 17px→21px, status banners 19px→23px

### Scene 12 — Control Tower / Dashboard
- **Fixed**: Audio tag missing `startFrom={0} volume={1}`
- **Fixed**: Panel taglines 15px→19px, bullet text 17px→20px

### All Scenes — Audio Audit
- Verified all 13 `*_padded.wav` files match JSON frame boundaries in `data/voiceover-cues.json`
- Confirmed ~30-frame buffer at end of each scene is intentional (not a sync bug)
- `npx tsc --noEmit` → exit code 0 across all scenes ✅

---

## Session 2 — earlier

### Scene 6 — Initial build
- Built 9-act self-improvement loop with pentagon SVG for Act 9
- Pentagon layout later identified as clumsy (fixed in Session 3)

### Scene 2 — Initial build
- Built opening hero + agent intro + ring animation
- Ring center positioning and angle distribution had bugs (fixed in Session 3)

### Design System
- Established font scale: hero=112, display=76, heading=58, title=42, body=28, caption=22, label=17
- Minimum readable body text in 1920×1080 video: ≥22px
- Content area: 1080 − 92 (header) − 148 (footer) = 840px tall

---

## Frame Boundaries (from data/voiceover-cues.json)

| Scene | Start | End   | Duration (frames) |
|-------|-------|-------|-------------------|
| 0     | 0     | 1529  | 1529              |
| 1     | 1529  | 3299  | 1770              |
| 2     | 3299  | 5519  | 2220              |
| 3     | 5519  | 7735  | 2216              |
| 4     | 7765  | 10649 | 2884              |
| 5     | 10649 | 13346 | 2697              |
| 6     | 13346 | 17063 | 3717              |
| 7     | 17063 | 18616 | 1553              |
| 8     | 18616 | 20251 | 1635              |
| 9     | 20251 | 21651 | 1400              |
| 10    | 21651 | 22769 | 1118              |
| 11    | 22769 | 24279 | 1510              |
| 12    | 24279 | 25106 | 827               |

---

## Known Issues / Pending

- [ ] Visual verification of Scene 2 ring+grid in Remotion Studio
- [ ] Visual verification of Scene 6 horizontal pipeline (Act 9) in Remotion Studio
- [ ] Scenes 3, 4, 5, 7, 9, 10 not yet audited for font size compliance
