import { defineConfig } from 'vite-plus';

export default defineConfig({
  test: {
    name: 'kern',
    environment: 'node',
    include: ['tests/kern/**/*.test.ts', 'tests/protokoll/**/*.test.ts'],
  },
});
