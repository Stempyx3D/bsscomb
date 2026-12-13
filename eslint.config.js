import js from "@eslint/js";
import tseslint from "typescript-eslint";

export default [
  {
    ignores: [
      "**/dist/**",
      "materials/**",
      "coverage/**",
      "test-results/**",
      "playwright-report/**",
    ],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ["packages/*/src/**/*.ts"],
    rules: {
      "no-restricted-globals": [
        "error",
        "document",
        "window",
        "fetch",
        "localStorage",
        "indexedDB",
      ],
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            "react",
            "react/*",
            "node:*",
            "**/apps/**",
            "@bsscomb/web",
            "@bsscomb/storage",
            "@bsscomb/ai-assistant",
          ],
        },
      ],
    },
  },
];
