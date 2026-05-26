// Brand-aligned cinematic design system for AutoRAG Architect.
// Mirrors the palette/typography from remotion-prompt.md §1.

export const COLORS = {
  // Backgrounds
  bg: "#05070D",
  bgSoft: "#0B0F1A",
  panel: "#111827",
  panelBorder: "#1F2937",

  // Brand
  primary: "#7C3AED",    // Deep Purple
  primaryGlow: "#A78BFA",
  navy: "#1E1B4B",       // Dark Navy
  accent: "#F97316",     // Orange (project brand — Rule 25)
  accentSoft: "#FB923C",

  // Holographic accent
  cyan: "#00E5FF",
  cyanGlow: "#00B8D4",

  // Semantic
  success: "#10B981",
  warning: "#F59E0B",
  error: "#EF4444",

  // Text
  text: "#F9FAFB",
  textMuted: "#CBD5E1",
  textDim: "#94A3B8",
} as const;

export const TYPOGRAPHY = {
  fontFamily:
    '"Inter", "SF Pro Display", -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
  fontFamilyMono:
    '"JetBrains Mono", "Fira Code", "Cascadia Code", Menlo, monospace',

  hero: { fontSize: 112, fontWeight: 800, letterSpacing: -2, lineHeight: 1.05 },
  display: { fontSize: 76, fontWeight: 700, letterSpacing: -1, lineHeight: 1.1 },
  heading: { fontSize: 58, fontWeight: 700, letterSpacing: -0.5, lineHeight: 1.15 },
  title: { fontSize: 42, fontWeight: 600, letterSpacing: -0.25, lineHeight: 1.2 },
  body: { fontSize: 28, fontWeight: 400, letterSpacing: 0, lineHeight: 1.5 },
  caption: { fontSize: 22, fontWeight: 400, letterSpacing: 0.5, lineHeight: 1.5 },
  label: { fontSize: 17, fontWeight: 600, letterSpacing: 1.4, lineHeight: 1.2, textTransform: "uppercase" as const },
} as const;

export const SPACING = {
  xs: 4,
  sm: 8,
  md: 16,
  lg: 24,
  xl: 32,
  xxl: 48,
  xxxl: 64,
} as const;

export const FPS = 30;
export const VIDEO_WIDTH = 1920;
export const VIDEO_HEIGHT = 1080;
export const TOTAL_FRAMES = 25106; // ~13:57 @ 30fps — 1s lead pad + audio-synced + scene3→4 gap
