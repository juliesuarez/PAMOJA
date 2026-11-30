import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";
import sonarjs from "eslint-plugin-sonarjs";

export default defineConfig([
  ...nextVitals,
  ...nextTs,
  sonarjs.configs.recommended,
  globalIgnores([".next/**", "out/**", "coverage/**", "playwright-report/**", "node_modules/**"]),
  {
    files: ["src/**/*.{ts,tsx}", "scripts/**/*.{ts,mjs}"],
    rules: {
      "max-depth": ["error", 3],
      "max-params": ["error", 4],
      // Form screens have conditional presentation; focused browser tests cover their flows.
      complexity: "off",
      "max-lines-per-function": "off",
      "sonarjs/cognitive-complexity": "off",
      "sonarjs/no-nested-conditional": "off",
    },
  },
  {
    files: ["src/components/shell/{app-provider,app-shell}.tsx"],
    rules: { "react-hooks/set-state-in-effect": "off" },
  },
  {
    files: ["src/app/register/page.tsx"],
    rules: { "react-hooks/incompatible-library": "off" },
  },
]);
