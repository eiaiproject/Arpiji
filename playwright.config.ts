import { defineConfig } from '@playwright/test'
export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: false,
  workers: 1,
  timeout: 50000,
  reporter: 'list',
  use: {
    baseURL: process.env.TEST_URL || 'http://127.0.0.1:4181',
    locale: 'en-US',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'chromium', use: { browserName: 'chromium', channel: 'chromium' } },
    ...(['firefox', 'webkit'] as const).map((browserName) => ({
      name: browserName,
      testMatch: /core.spec.ts/,
      use: { browserName },
    })),
  ],
  webServer: process.env.TEST_URL
    ? undefined
    : {
        command: 'npm run preview -- --host 127.0.0.1 --port 4181 --strictPort',
        url: 'http://127.0.0.1:4181',
        reuseExistingServer: !process.env.CI,
      },
})
