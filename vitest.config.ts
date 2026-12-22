import { defineConfig } from 'vite-plus';

export default defineConfig({
  test: {
    projects: [
      './vitest.kern.config.ts',
      './vitest.durchlauf.config.ts',
      './vitest.worker.config.ts',
    ],
    coverage: {
      provider: 'v8',
      include: ['src/protokoll/**/*.ts', 'src/spiel/kern/**/*.ts'],
      thresholds: { lines: 95, branches: 95, functions: 95, statements: 95 },
    },
  },
});
