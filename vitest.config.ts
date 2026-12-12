import { defineConfig } from "vitest/config";
export default defineConfig({
  test: {
    coverage: {
      include: ["packages/*/src/**/*.ts"],
      reporter: ["text", "json-summary"],
      thresholds: { perFile: true, lines: 95 },
    },
  },
});
