import { defineConfig, devices } from '@playwright/test'

const manageWebServer = process.env.PHOTO_STUDIO_PLAYWRIGHT_NO_SERVER !== '1'

export default defineConfig({
  testDir: './tests/e2e/photo-studio',
  fullyParallel: false,
  reporter: [['list']],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },
  projects: [
    {
      name: 'chrome',
      use: { ...devices['Desktop Chrome'], channel: 'chrome' },
    },
  ],
  ...(manageWebServer ? {
    webServer: {
      command: 'npx.cmd next dev --hostname 127.0.0.1 --port 3000',
      url: 'http://127.0.0.1:3000',
      reuseExistingServer: false,
      timeout: 120 * 1000,
    },
  } : {}),
  timeout: 30 * 1000,
  expect: {
    timeout: 5 * 1000,
  },
})
