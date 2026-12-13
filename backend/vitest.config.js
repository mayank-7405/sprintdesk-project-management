import { defineConfig } from 'vitest/config';

export default defineConfig({
  test: {
    // Test files share one database, so they run one at a time.
    fileParallelism: false,
    // Generous limits for a cloud database such as Atlas.
    testTimeout: 30000,
    hookTimeout: 30000,
  },
});
