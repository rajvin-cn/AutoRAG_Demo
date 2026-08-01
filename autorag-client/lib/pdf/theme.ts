/**
 * Enterprise Evaluation PDF Report -- shared design tokens (EPIC-07 PDF scope,
 * pulled into v4.0 MVP 02-Aug-2026, see .claude/docs/roadmap/VERSION_5_ROADMAP.md
 * §26.1). Mirrors the app's own 3-semantic-color discipline (lib/score.ts's
 * deploy/hitl/retry bands) rather than inventing a separate report palette --
 * a reader who already knows the app's green/amber/red meaning shouldn't have
 * to relearn it in the PDF.
 */

export const PDF_COLORS = {
  ink: "#1E1B4B", // dark navy -- headings, primary text (matches docs Saffronyx navy)
  body: "#334155",
  muted: "#64748B",
  border: "#E2E8F0",
  surface: "#F8FAFC",
  accent: "#7C3AED", // deep purple -- brand accent, section eyebrows
  brandOrange: "#F97316", // AutoRAG Architect wordmark (Rule 25 brand block)
  deploy: "#059669", // emerald -- deploy-eligible / positive
  deploySoft: "#ECFDF5",
  hitl: "#B45309", // amber -- HITL band / warning
  hitlSoft: "#FFFBEB",
  retry: "#BE123C", // rose -- hard block / critical
  retrySoft: "#FFF1F2",
  white: "#FFFFFF",
} as const;

export const PDF_TYPE = {
  title: 30,
  heading: 20,
  subheading: 14,
  body: 10.5,
  caption: 8.5,
} as const;

export function bandColors(band: "deploy" | "hitl" | "retry") {
  switch (band) {
    case "deploy":
      return { fg: PDF_COLORS.deploy, bg: PDF_COLORS.deploySoft };
    case "hitl":
      return { fg: PDF_COLORS.hitl, bg: PDF_COLORS.hitlSoft };
    case "retry":
      return { fg: PDF_COLORS.retry, bg: PDF_COLORS.retrySoft };
  }
}
