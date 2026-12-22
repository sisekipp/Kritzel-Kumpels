import { cloudflare } from '@cloudflare/vite-plugin';
import { defineConfig } from 'vite-plus';
import { format } from './werkzeug/format.ts';
import { lint } from './werkzeug/lint.ts';

export default defineConfig({
  plugins: [cloudflare()],
  environments: { client: { build: { target: 'safari16' } } },
  build: { chunkSizeWarningLimit: 1600 },
  fmt: format,
  lint,
});
