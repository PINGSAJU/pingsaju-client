import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
    include: ["scripts/**/*.test.mts", "src/**/*.test.{ts,tsx}"],
    coverage: {
      provider: "v8",
      include: ["scripts/pr-rules.mts"],
      reporter: ["text", "lcov"],
      thresholds: {
        lines: 95,
        functions: 95,
        branches: 90,
        statements: 95,
      },
    },
  },
});
