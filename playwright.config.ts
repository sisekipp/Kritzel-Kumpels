import { defineConfig, devices } from '@playwright/test';

const adresse = 'http://localhost:4173';
const inCi = process.env['CI'] !== undefined;
const softwareGrafik = ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'];

export default defineConfig({
  testDir: 'tests/e2e',
  outputDir: 'test-results',
  fullyParallel: true,
  workers: 2,
  forbidOnly: inCi,
  reporter: inCi ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { baseURL: adresse, trace: inCi ? 'retain-on-failure' : 'off' },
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
