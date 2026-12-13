import { defineConfig } from "@playwright/test";

const baseURL = "http://127.0.0.1:4173";
export default defineConfig({
  testDir: "./smoke",
  use: { baseURL },
  globalSetup: "./smoke/preview.ts",
});
