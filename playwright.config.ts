import { defineConfig, devices } from '@playwright/test';

/**
 * End-to-end tests run against the REAL static export, not the dev server.
 *
 * That distinction matters here more than usual. Everything this project is
 * betting on (trailing-slash URLs, a search index downloaded as a file, route
 * handlers frozen into `out/`, a 404 page served by the host) only exists after
 * `next build`. A dev-server test suite would pass while production was broken.
 *
 * `scripts/serve-static.mjs` reproduces the hosting contract that Apache
 * implements through `out/.htaccess`, so a URL that works here works there.
 */
const PORT = 3111;

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [['github'], ['list']] : 'list',

  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
    screenshot: 'only-on-failure',
  },

  projects: [
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1440, height: 900 } },
    },
    { name: 'mobile', use: { ...devices['Pixel 7'] } },
  ],

  webServer: {
    command: `node scripts/serve-static.mjs`,
    url: `http://localhost:${PORT}/`,
    env: { PORT: String(PORT) },
    reuseExistingServer: !process.env.CI,
    timeout: 60_000,
  },
});
