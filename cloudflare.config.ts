import { defineConfig, exports } from 'cf/config';
import * as entrypoint from './src/worker/index.ts' with { type: 'cf-worker' };

export default defineConfig({
  worker: {
    name: 'kritzel-kumpels',
    compatibilityDate: '2026-12-17',
    entrypoint,
    assets: { notFoundHandling: 'none' },
    observability: { enabled: true },
    exports: {
      Weiterleitung: exports.durableObject({ storage: 'sqlite' }),
    },
  },
});
