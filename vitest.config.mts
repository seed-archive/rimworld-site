import path from "node:path";

import { defineConfig } from "vitest/config";

// The app's imports start with `@/` (tsconfig.json `paths`); Vitest needs the
// same alias to load them.
export default defineConfig({
  resolve: { alias: { "@": path.resolve(import.meta.dirname) } },
});
