# AgentOrchestratorWheel Redesign Notes (paused, 31-Jul-2026)

*File created by Mahesh Kumar, Project Lead.*

**Status**: Deferred — landing page is using a static image in place of the live animation for now.
Current animated component untouched at `AgentOrchestratorWheel.tsx`. This file captures the
feedback so it isn't lost.

## Priority-ordered issues (from user review of the live animation)

1. **Too many cards visible at once** ⭐⭐⭐⭐⭐ — all 9 agent cards render simultaneously. Should
   show only Current (large) / Previous (medium) / Next (medium); everything else faded to 20–30%
   opacity or icon-only.
2. **Cards overlap the orbit** ⭐⭐⭐⭐⭐ — several cards extend into the orbit path. Increase
   radius ~40–60px so the orbit line stays visually clean.
3. **Active card is too large / triple emphasis** ⭐⭐⭐⭐☆ — center card + floating active card +
   orange glow all compete. Pick one: either the center hub is the highlight, or the orbiting
   active card is — not both.
4. **Too much glow** ⭐⭐⭐⭐☆ — center, active card, orbit, nodes, and the orange trail all glow.
   Reserve glow for the active node only.
5. **Orbit is too busy** ⭐⭐⭐⭐☆ — currently multiple rings (dashed ring, dotted reverse-spin
   ring, plain ring), orbit path, radial spokes, and a circulating progress arrow all layer
   together. Keep one main orbit + one faint outer guide ring; drop the rest.
6. **Too much text per card** ⭐⭐⭐⭐☆ — name + description + category pill is a lot at this
   scale. Show name + one short phrase only; save tags/category for hover state.
7. **Nodes too close together** ⭐⭐⭐⭐☆ — 9 cards at 40° apart is cramped. Keep icons always
   visible at that spacing, but only expand to a full card when active.
8. **Animation is too fast** ⭐⭐⭐⭐☆ — recommended pacing:
   - Orbit rotation: 25–30s per revolution
   - Progress arc: 2–3s between agents
   - Card expand: 250–300ms
   - Glow fade: 400ms
9. **Use progressive disclosure** ⭐⭐⭐⭐⭐ — orbit + faded icons always visible; only the active
   agent's icon expands into a card; previous collapses back to icon before/as the next expands.
   Never 9 expanded cards at once.
10. **Center should dominate** ⭐⭐⭐⭐⭐ — target visual weight ~70% center / 30% orbit (currently
    closer to 40/60). The center orchestrator hub is the hero; the orbit supports it.

## Recommended interaction model (summary)

Replace "9 permanent expanded cards orbiting the center" with "9 orbiting icons, one of which
expands into a card when active":

- Icon becomes active → smoothly expands into a card (250–300ms)
- Previous active card collapses back to icon
- Only one expanded card visible at any time
- Orbit pauses briefly while a card is expanded, then resumes rotation

Rationale (user's own framing, worth preserving): this communicates that the orchestrator
activates one agent at a time, matching how the real AutoRAG workflow behaves — not all 9 agents
running simultaneously.

## Current implementation reference

`components/marketing/AgentOrchestratorWheel.tsx` (as of this note):
- All 9 cards always rendered at `w-[88px]`, full text (name/shortDesc/category), radius 180/500
  viewBox units
- 3 concentric rings (dashed spin, dotted reverse-spin, plain) + orbit circle + per-agent arc
  segments + per-agent radial rays + circulating arrow, all always visible
- 4s interval per agent transition, 800ms pulse wave
- Center hub separately glowing (`shadow-[0_0_35px_rgba(245,158,11,0.45)]`) alongside the active
  card's own glow (`shadow-[0_0_24px_rgba(245,158,11,0.6)]`) — the "two things glowing at once"
  issue from point 3/4 above

When this work resumes: rewrite as icon-only orbit + single expand-on-active card, apply the
timing values from point 8, and drop to one ring + one guide ring per point 5.
