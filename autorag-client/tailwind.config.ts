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
      },
      fontFamily: {
        sans: ["var(--font-inter)", "system-ui", "sans-serif"],
        mono: ["var(--font-jetbrains-mono)", "monospace"],
      },
      maxWidth: {
        content: "1600px",
      },
    },
  },
  plugins: [],
};

export default config;