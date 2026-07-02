// Flat ESLint config (ESLint 9 + Next.js 16).
// `next lint` was removed in Next 16 and the legacy .eslintrc.json is not
// compatible with eslint-config-next@16's flat config — so the lint entrypoint
// is `eslint .` against this file. Rules preserve the team's prior standards.

import nextCoreWebVitals from "eslint-config-next/core-web-vitals.js";

const nextConfigs = Array.isArray(nextCoreWebVitals) ? nextCoreWebVitals : [nextCoreWebVitals];

const config = [
  {
    ignores: ["node_modules/**", ".next/**", "e2e/**", "next-env.d.ts"],
  },
  ...nextConfigs,
  {
    // Scope to TS/TSX so the @typescript-eslint plugin (registered by
    // eslint-config-next only for TS files) is in scope for these rules.
    files: ["**/*.ts", "**/*.tsx"],
    rules: {
      "@typescript-eslint/no-explicit-any": "error",
      "@typescript-eslint/no-unused-vars": [
        "error",
        { argsIgnorePattern: "^_", varsIgnorePattern: "^_" },
      ],
      "@typescript-eslint/consistent-type-imports": ["warn", { prefer: "type-imports" }],
      "no-console": ["warn", { allow: ["warn", "error"] }],
      "prefer-const": "error",
      "no-var": "error",
    },
  },
];

export default config;
