import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite-plus';
import { auslieferung, DIENST } from './werkzeug/auslieferung.ts';
import { format } from './werkzeug/format.ts';
import { lint } from './werkzeug/lint.ts';

export default defineConfig({
  plugins: [cloudflare(), auslieferung()],
  environments: {
    client: {
      build: {
        target: 'safari16',
        rolldownOptions: {
          input: { index: 'index.html', dienst: 'src/spiel/dienst/dienst.ts' },
          output: {
            // Der Service Worker braucht eine feste Adresse ganz oben, sonst gilt er nicht für alles
            entryFileNames: ({ name }) => (name === 'dienst' ? DIENST : 'assets/[name]-[hash].js'),
          },
        },
      },
    },
  },
  build: { chunkSizeWarningLimit: 1600 },
  fmt: format,
  lint,
});
