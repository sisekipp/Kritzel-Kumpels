import { defineConfig, devices } from '@playwright/test';

const adresse = 'http://localhost:4173';
const inCi = process.env['CI'] !== undefined;
const softwareGrafik = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  // Die CI zeichnet ohne Grafikkarte; mehrere Tests zugleich überlasten dort den Prozessor
  workers: inCi ? 1 : 2,
  timeout: inCi ? 180_000 : 30_000,
  // Zwei oder drei Browser zugleich brauchen dort zusammen bis zu einer Minute zum Start
  expect: { timeout: inCi ? 60_000 : 5_000 },
  forbidOnly: inCi,
  reporter: inCi ? [['list'], ['html', { open: 'never' }]] : 'list',
  // An einem Service Worker vorbei lassen sich Antworten nicht nachahmen; `app.spec.ts` erlaubt ihn
  use: { serviceWorkers: 'block', baseURL: adresse, trace: 'off', screenshot: 'only-on-failure' },
  webServer: {
    command: 'pnpm preview --port 4173 --strictPort',
    url: adresse,
    reuseExistingServer: !inCi,
  },
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
        viewport: { width: 1024, height: 768 },
        launchOptions: { args: softwareGrafik },
      },
    },
  ],
});
