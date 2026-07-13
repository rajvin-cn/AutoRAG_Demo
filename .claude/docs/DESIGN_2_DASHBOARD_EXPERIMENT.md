# Design 2 — Figma-inspired contrast experiment, `/dashboard` only (13-Jul-2026)

**Status**: Experimental, isolated to `/dashboard`. Design 1 (commit `4709a75`) remains
the baseline for every other page. This is not a replacement — it's a comparison.

## Source

`DESIGN.md` at repo root, fetched via `npx getdesign@latest add figma` (real npm
package, npmjs.com/package/getdesign). Documents Figma's own marketing-site visual
system: monochrome black/white core, oversized pastel "color-block" sections, pill
buttons, 86px editorial display type, figmaSans/figmaMono.

## What was extracted (principles) vs. rejected (identity)

**Extracted and adapted:**
1. **"Selected = primary surface."** Figma's `pricing-tab-selected` uses the exact
   same solid black fill as `button-primary` — a selected state is never a lighter
   tint of the primary color, it *is* the primary color. Applied to AutoRAG's journey
   stepper: the active step gets a solid `#5B5CE2` (Indigo) fill with white text,
   replacing Design 1's light `#F5F5FF` tint + colored text.
2. **"Weight, not opacity, carries hierarchy."** Figma never uses mid-gray for
   de-emphasis — it flexes `figmaSans` font-weight instead. Adapted (without
   adopting variable-weight fonts AutoRAG doesn't ship): secondary text moved from
   pure light-gray-regular to a darker, medium-weight treatment; primary numerals/
   names moved to a heavier weight than Design 1's plain `font-bold`.
3. **Shadow-light, hairline-first elevation.** Crisper borders (`#CBD5E1` vs. Design
   1's `#D8DEE8`) as the default depth cue; soft shadow layering reserved for
   resting-state cards is slightly deepened, hover elevation stays the primary
   "interactive" signal.
4. **Confident corner-radius scale.** Statement surfaces (hero, major cards) get a
   more generous radius than Design 1's `0.75rem`/`1rem`; controls stay tight.

**Explicitly rejected** (Figma brand identity, wrong idiom for a data-dense Mission
Control app, not just "borrowed too far"):
- The black/white/pastel color-block palette — AutoRAG keeps its own functional
  colors untouched: **Indigo** = Primary/Command, **Cyan** = Observer, **Amber** =
  Diagnoser, **Violet** = Improver, **Emerald** = Success/Deploy, **Coral** =
  Failure/Block.
- Pill-shaped buttons everywhere — AutoRAG's existing button language (rounded-lg,
  not full pill) is unchanged.
- Full-bleed pastel "color-block" sections — this pattern reads as marketing-page
  storytelling, not an operational dashboard; not used.
- `figmaSans`/`figmaMono`, 86px display type, Figma naming/logo — none of it.

## Scope discipline

This experiment touches **only**:
`components/dashboard/WelcomeHero.tsx`, `JourneySteps.tsx`, `KpiRow.tsx`,
`components/ui/stat-card.tsx`, `HITLApprovalQueue.tsx`, `PipelineTable.tsx`,
`PipelineStatusBadge.tsx`, `DashboardView.tsx`.

New CSS added to `globals.css` uses a `.d2-*` class prefix, purely additive — no
existing shared class (`.page-bg`, `.panel-card`, `.kpi-tile`, `.glass-card`) was
modified. `AppShell.tsx`, `sidebar.tsx`, and `DashboardTopbar.tsx` are untouched, so
every other page renders exactly as Design 1 left it.

No backend, API, data-wiring, metric, routing, null-semantic, provenance, or
runtime-state changes.
