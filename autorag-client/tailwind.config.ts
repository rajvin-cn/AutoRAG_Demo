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
        /* ── Brand (earth-tone, ADR-010) ── */
        brand: "#F97316",       // AutoRAG Architect wordmark (Rule 25) — unchanged, brand-attribution rule is independent of theme
        "brand-1": "#c58341",   // primary bronze accent
        "brand-2": "#d4a373",   // secondary bronze accent

        /* ── Earth-tone palette (ADR-010) — full scale, verbatim ── */
        tea_green:    { DEFAULT: "#ccd5ae", 100: "#2d331a", 200: "#5b6635", 300: "#88994f", 400: "#acbb7b", 500: "#ccd5ae", 600: "#d6debe", 700: "#e1e6cf", 800: "#ebeedf", 900: "#f5f7ef" },
        beige:        { DEFAULT: "#e9edc9", 100: "#3d4216", 200: "#79842c", 300: "#b3c146", 400: "#ced788", 500: "#e9edc9", 600: "#edf1d4", 700: "#f2f4df", 800: "#f6f8ea", 900: "#fbfbf4" },
        cornsilk:     { DEFAULT: "#fefae0", 100: "#5d5103", 200: "#baa206", 300: "#f8dc27", 400: "#fbeb84", 500: "#fefae0", 600: "#fefbe7", 700: "#fefced", 800: "#fffdf3", 900: "#fffef9" },
        papaya_whip:  { DEFAULT: "#faedcd", 100: "#533e08", 200: "#a57b10", 300: "#eab227", 400: "#f2d079", 500: "#faedcd", 600: "#fbf1d6", 700: "#fcf4e0", 800: "#fdf8eb", 900: "#fefbf5" },
        light_bronze: { DEFAULT: "#d4a373", 100: "#32210f", 200: "#64411f", 300: "#96622e", 400: "#c58341", 500: "#d4a373", 600: "#dcb68f", 700: "#e5c8ab", 800: "#eedac7", 900: "#f6ede3" },

        /* ── Sidebar surface (light, default) ── */
        sidebar: {
          0: "#f6f8ea",
          1: "#f6f8ea",
          2: "#fbfbf4",
        },

        /* ── Workspace surface (light, default) ── */
        ws: {
          0: "#fffdf3",
          1: "#fefbf5",
          2: "#fbfbf4",
          3: "#fdf8eb",
        },

        /* ── Text hierarchy ── */
        "text-1": "#2d331a",
        "text-2": "#64411f",
        "text-3": "#96622e",

        /* ── Status — kept independent of the brand palette (functional signals, Rule 25) ── */
        status: {
          success: "#10B981",
          warning: "#F59E0B",
          error:   "#EF4444",
          cyan:    "#06B6D4",
        },

        /* ── 9-agent colors (frontend_design.md SOT §11) — kept independent of the
           earth palette; earth hues (tea_green/beige) are too close in hue to stay
           distinguishable from each other if substituted here. ── */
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

        /* ── Workspace surface tokens (light, default — ADR-010) ── */
        accent: {
          DEFAULT: "#c58341",   // light_bronze-400
          light:   "#d4a373",   // light_bronze-DEFAULT
          border:  "#96622e",   // light_bronze-300
        },
        bg: {
          main:        "#fffdf3",   // cornsilk-800
          sidebar:     "#f6f8ea",   // beige-800
          card:        "#fefbf5",   // papaya_whip-900
          "card-hover":"#fdf8eb",   // papaya_whip-800
          input:       "#fefbf5",   // papaya_whip-900
        },
        line: {
          DEFAULT: "#eedac7",   // light_bronze-800
          accent:  "#96622e",   // light_bronze-300
        },

        /* ── shadcn/ui neutral aliases — CSS-var-driven (ADR-010) ──
           24-Jul-2026: previously hardcoded to literal hex (bypassing the
           CSS-var tokens in globals.css entirely — see git history for the
           19-Jul-2026 comment documenting that exact bug for the dark
           theme). Wired to `hsl(var(--x))` so `bg-card`/`border`/`bg-muted`/
           `text-muted-foreground` (Card, Button outline, Input, Select,
           Dialog...) now genuinely respond to the `.dark` class toggle
           instead of being statically bound to one theme. */
        background:        "hsl(var(--background))",
        foreground:        "hsl(var(--foreground))",
        muted:              "hsl(var(--muted))",
        "muted-foreground": "hsl(var(--muted-foreground))",
        card:               "hsl(var(--card))",
        "card-foreground":  "hsl(var(--card-foreground))",
        border:             "hsl(var(--border))",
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
        DEFAULT: "#eedac7",
      },

      transitionDuration: {
        "250": "250ms",
      },
    },
  },
  plugins: [],
};

export default config;
