import path from "node:path";
import { defineConfig } from "vitest/config";

export default defineConfig({
  resolve: { alias: { "@": path.resolve(__dirname, "src") } },
  // tsconfig keeps `jsx: "preserve"` for Next.js; Vite 8 (Oxc) needs JSX compiled to import .tsx modules.
  oxc: { jsx: { runtime: "automatic" } },
  test: { include: ["tests/unit/**/*.test.ts"], environment: "node" },
});
