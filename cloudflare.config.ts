import { bindings, defineConfig, exports } from 'cf/config';
import * as entrypoint from './src/worker/index.ts' with { type: 'cf-worker' };

export default defineConfig({
  worker: {
    name: 'kritzel-kumpels',
    compatibilityDate: '2026-12-17',
    entrypoint,
    assets: { notFoundHandling: 'none' },
    observability: { enabled: true },
    env: {
      // Ein Gerät sichert höchstens alle paar Sekunden; mehr spricht für ausprobierte Codes
      SPIELSTAND_DROSSEL: bindings.rateLimit({ namespace: '1', simple: { limit: 60, period: 60 } }),
    },
    exports: {
      Spielstandhalter: exports.durableObject({ storage: 'sqlite' }),
      Weiterleitung: exports.durableObject({ storage: 'sqlite' }),
    },
  },
});
