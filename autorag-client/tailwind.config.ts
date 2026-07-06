import type { Config } from "tailwindcss";

/**
 * Tailwind config — wires the UI/UX Design System SOT §2 tokens.
 * Without this file every Tailwind class in the app is a no-op (Critical Gap #1).
 * Accent is #7C3AED (NOT the superseded #6D4AFF).
 */
const config: Config = {
  darkMode: "class",
  content: [
    "./app/**/*.{ts,tsx}",
    "./components/**/*.{ts,tsx}",
    "./hooks/**/*.{ts,tsx}",
    "./lib/**/*.{ts,tsx}",
    "./ui/**/*.{ts,tsx}",
  ],
  theme: {
    extend: {
      colors: {
        accent: {
          DEFAULT: "#7C3AED",
          light: "#A78BFA",
          border: "#4C1D95",
        },
        brand: "#F97316", // "AutoRAG Architect" wordmark (Rule 25 brand rule)
        bg: {
          main: "#030712",
          sidebar: "#071124",
          card: "#0F172A",
          "card-hover": "#162032",
          input: "#0D1629",
        },
        status: {
          success: "#22C55E",
          warning: "#F59E0B",
          error: "#EF4444",
          critical: "#DC2626",
        },
        line: {
          DEFAULT: "#1E293B",
          accent: "#4C1D95",
        },
        // shadcn/ui-standard neutral aliases — filling a pre-existing gap: Card.tsx
        // already referenced `text-card-foreground`/`text-muted-foreground` before
        // these were ever defined. Values mirror the existing bg.*/line tokens above
        // rather than inventing a second palette.
        background: "#030712",
        foreground: "#F8FAFC",
        muted: "#1E293B",
        "muted-foreground": "#94A3B8",
        "card-foreground": "#F8FAFC",
        border: "#1E293B",
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      fontSize: {
        // Typography scale — Enterprise Typography Specification
        display: ["3rem", { lineHeight: "3.5rem", fontWeight: "700" }],    // 48/56
        h1:      ["2rem", { lineHeight: "2.5rem", fontWeight: "700" }],    // 32/40
        h2:      ["1.75rem", { lineHeight: "2.25rem", fontWeight: "700" }], // 28/36
        h3:      ["1.5rem", { lineHeight: "2rem", fontWeight: "600" }],    // 24/32
        h4:      ["1.25rem", { lineHeight: "1.75rem", fontWeight: "600" }], // 20/28
        h5:      ["1.125rem", { lineHeight: "1.625rem", fontWeight: "600" }], // 18/26
        h6:      ["1rem", { lineHeight: "1.5rem", fontWeight: "600" }],    // 16/24
        "body-lg": ["1rem", { lineHeight: "1.5rem", fontWeight: "400" }],  // 16/24
        body:    ["0.9375rem", { lineHeight: "1.375rem", fontWeight: "400" }], // 15/22
        "body-sm": ["0.875rem", { lineHeight: "1.25rem", fontWeight: "400" }], // 14/20
        caption: ["0.75rem", { lineHeight: "1.125rem", fontWeight: "400" }], // 12/18
        tiny:    ["0.6875rem", { lineHeight: "1rem", fontWeight: "400" }],  // 11/16
        // KPI card metric number
        "kpi":   ["2.25rem", { lineHeight: "2.75rem", fontWeight: "700" }], // 36/44
      },
      maxWidth: {
        content: "1600px",
      },
      borderColor: {
        DEFAULT: "#1E293B",
      },
    },
  },
  plugins: [],
};

export default config;