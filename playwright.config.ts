import type { PlaywrightTestConfig } from '@playwright/test'
import { devices } from '@playwright/test'

const config: PlaywrightTestConfig = {
  testDir: './e2e',
  timeout: 30_000,
  expect: {
    timeout: 5000,
  },
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  reporter: [['list'], ['html', { outputFolder: 'playwright-report' }]],
  use: {
    baseURL: 'http://127.0.0.1:3000',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    viewport: { width: 1280, height: 800 },
  },
  webServer: [
    {
      command:
        'NODE_ENV=production pnpm --filter @app/api build && NODE_ENV=production DATABASE_URL=postgresql://app:app@localhost:5433/webnovel API_BASE_URL=http://127.0.0.1:3001 BETTER_AUTH_SECRET=playwright-local-dev-secret-1234567890-abcdefghijklmnopqrstuvwxyz BETTER_AUTH_URL=http://127.0.0.1:3000 WEB_APP_URL=http://127.0.0.1:3000 BETTER_AUTH_TRUSTED_ORIGINS=http://127.0.0.1:3000,http://localhost:3000 CORS_ALLOWED_ORIGINS=http://127.0.0.1:3000,http://localhost:3000 API_PORT=3001 pnpm --filter @app/api -- start:prod',
      port: 3001,
      timeout: 120_000,
      reuseExistingServer: false,
    },
    {
      command:
        'NODE_ENV=production pnpm --filter @app/web build && NODE_ENV=production DATABASE_URL=postgresql://app:app@localhost:5433/webnovel API_BASE_URL=http://127.0.0.1:3001 BETTER_AUTH_SECRET=playwright-local-dev-secret-1234567890-abcdefghijklmnopqrstuvwxyz BETTER_AUTH_URL=http://127.0.0.1:3000 WEB_APP_URL=http://127.0.0.1:3000 BETTER_AUTH_TRUSTED_ORIGINS=http://127.0.0.1:3000,http://localhost:3000 pnpm --filter @app/web exec next start --hostname 127.0.0.1 --port 3000',
      port: 3000,
      timeout: 120_000,
      reuseExistingServer: false,
    },
  ],
  projects: [
    {
      name: 'chromium',
      use: {
        ...devices['Desktop Chrome'],
      },
    },
  ],
}

export default config
