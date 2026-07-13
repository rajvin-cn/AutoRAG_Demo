import type { Config } from "tailwindcss";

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
        /* ── Brand ── */
        brand: "#F97316",       // AutoRAG Architect wordmark (Rule 25)
        "brand-1": "#2563EB",   // primary blue
        "brand-2": "#7C3AED",   // primary purple

        /* ── Sidebar surface (dark) ── */
        sidebar: {
          0: "#050816",
          1: "#081020",
          2: "#0A1226",
        },

        /* ── Workspace surface (light) ── */
        ws: {
          0: "#FFFFFF",
          1: "#F8FAFC",
          2: "#EEF3F9",
          3: "#F5F7FB",
        },

        /* ── Text hierarchy ── */
        "text-1": "#111827",
        "text-2": "#475569",
        "text-3": "#94A3B8",

        /* ── Status ── */
        status: {
          success: "#10B981",
          warning: "#F59E0B",
          error:   "#EF4444",
          cyan:    "#06B6D4",
        },

        /* ── 9-agent colors (frontend_design.md SOT §2) ── */
        agent: {
          ingestion: "#06B6D4",
          rewriter:  "#7C3AED",
          builder:   "#06B6D4",
          compressor:"#3B82F6",
          evaluator: "#F59E0B",
          observer:  "#38BDF8",
          diagnoser: "#EF4444",
          improver:  "#7C3AED",
          deployer:  "#10B981",
        },

        /* ── Workspace surface tokens (dark — matches Enterprise AI Command Center) ── */
        accent: {
          DEFAULT: "#7C3AED",   // primary purple
          light:   "#8B5CF6",
          border:  "#6D28D9",
        },
        bg: {
          main:        "#080C18",   // workspace background (deep dark)
          sidebar:     "#071124",   // sidebar dark
          card:        "#0F1629",   // dark card surface
          "card-hover":"#131D35",   // hover state
          input:       "#0A1424",   // dark input background
        },
        line: {
          DEFAULT: "#1E293B",   // dark border
          accent:  "#1E3A8A",
        },

        /* ── shadcn/ui neutral aliases (light workspace — ADR-008, frontend_design.md §2) ──
           `card` was previously only defined nested under `bg.card` (generating the
           Tailwind class `bg-bg-card`, not `bg-card`), so every shadcn <Card> in the
           app rendered with no background fill at all while its near-white
           `card-foreground` text still applied — invisible text on light pages,
           masked only because the whole app used to be dark (12-Jul-2026 fix). */
        background:        "#F6F8FC",
        foreground:        "#172033",
        muted:             "#F1F5F9",
        "muted-foreground":"#667085",
        card:              "#FFFFFF",
        "card-foreground": "#172033",
        border:            "#E6EAF0",
      },

      fontFamily: {
        /* Typography spec (Doc 04): three families, three jobs */
        head: ["var(--font-space-grotesk)", "sans-serif"], // H3+ only
        sans: ["var(--font-inter)",         "system-ui", "sans-serif"],  // all UI/body
        mono: ["var(--font-jetbrains-mono)","monospace"],  // all numbers/data
        /* SOT aliases */
        heading: ["var(--font-space-grotesk)", "sans-serif"],
        body:    ["var(--font-inter)", "system-ui", "sans-serif"],
      },

      fontSize: {
        /* Doc 04 type scale — 6 steps */
        display: ["3.5rem",  { lineHeight: "1.1",  fontWeight: "700", letterSpacing: "-0.01em" }], // 56px
        h1:      ["2.625rem",{ lineHeight: "1.1",  fontWeight: "700", letterSpacing: "-0.01em" }], // 42px
        h2:      ["2rem",    { lineHeight: "1.3",  fontWeight: "700" }], // 32px
        h3:      ["1.5rem",  { lineHeight: "1.3",  fontWeight: "600" }], // 24px
        body:    ["1rem",    { lineHeight: "1.55", fontWeight: "400" }], // 16px
        caption: ["0.8125rem",{ lineHeight: "1.55",fontWeight: "400" }], // 13px
        /* Legacy aliases kept for existing components */
        "body-lg":  ["1rem",     { lineHeight: "1.5rem", fontWeight: "400" }],
        "body-sm":  ["0.875rem", { lineHeight: "1.25rem",fontWeight: "400" }],
        tiny:       ["0.6875rem",{ lineHeight: "1rem",   fontWeight: "400" }],
        kpi:        ["1.875rem", { lineHeight: "1",      fontWeight: "600" }], // 30px mono KPI
      },

      borderRadius: {
        sm: "8px",
        md: "16px",
        lg: "24px",
        xl: "32px",
      },

      maxWidth: {
        content: "1440px",
      },

      borderColor: {
        DEFAULT: "#1E293B",
      },

      transitionDuration: {
        "250": "250ms",
      },
    },
  },
  plugins: [],
};

export default config;
