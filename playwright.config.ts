import { defineConfig, devices } from '@playwright/test';
import { STORAGE_STATE } from './fixtures/test-data';

const isCI = !!process.env.CI;


export default defineConfig({
  testDir: './tests',
  outputDir: 'test-results', // screenshots on failure land here

  fullyParallel: true,
  forbidOnly: isCI,
  retries: isCI ? 1 : 0,
  workers: isCI ? 2 : undefined,

  // Non-default timeouts (justified in README):
  //  - test: 30s is the default but we state it explicitly
  //  - expect: 7s (default 5s) to absorb SauceDemo's occasional slow responses
  //  - navigation: 20s so performance_glitch_user (~5s delay) never flakes
  timeout: 30_000,
  expect: { timeout: 7_000 },

  reporter: [['html', { open: 'never' }], ['list']],

  use: {
    baseURL: 'https://www.saucedemo.com',
    testIdAttribute: 'data-test', // SauceDemo exposes data-test on almost everything
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },

  projects: [
    // Logs in once and saves the session (storageState).
    { name: 'setup', testMatch: /auth\.setup\.ts/ },

    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'], storageState: STORAGE_STATE },
      dependencies: ['setup'],
    },
  ],
});
