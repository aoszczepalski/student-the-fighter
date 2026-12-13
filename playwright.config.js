// Konfiguracja testów E2E. Lokalnie można wskazać własną przeglądarkę: PW_CHROME=/sciezka/do/chrome
import { defineConfig } from '@playwright/test';

const PORT = 4173;
const SMOKE = process.env.SMOKE_URL;

export default defineConfig({
  testDir: SMOKE ? 'tests/smoke' : 'tests/e2e',
  timeout: 120000,
  fullyParallel: false,
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: SMOKE || ('http://localhost:' + PORT + '/'),
    viewport: { width: 1280, height: 760 },
    launchOptions: process.env.PW_CHROME ? { executablePath: process.env.PW_CHROME } : {},
    trace: 'retain-on-failure'
  },
  webServer: SMOKE ? undefined : { command: 'node tests/serwer.mjs ' + PORT, port: PORT, reuseExistingServer: true }
});
