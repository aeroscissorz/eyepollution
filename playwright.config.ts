import { defineConfig, devices } from '@playwright/test';

/** Node's process.env, without pulling in @types/node for one value. */
declare const process: { env: Record<string, string | undefined> };

const PORT = 4317;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 60_000,
  fullyParallel: false,
  reporter: 'list',
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'chromium', use: { ...devices['Desktop Chrome'] } }],
  webServer: {
    // Builds against a fake Supabase URL; the tests intercept every request to it.
    command: `npx vite build --outDir dist-e2e && npx vite preview --outDir dist-e2e --port ${PORT} --strictPort`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: false,
    timeout: 120_000,
    env: {
      VITE_SUPABASE_URL: 'https://e2e-fake.supabase.co',
      VITE_SUPABASE_ANON_KEY: 'e2e-anon-key',
      // Off unless the run sets it: VITE_FEATURE_UNSLOP=true npx playwright test
      VITE_FEATURE_UNSLOP: process.env.VITE_FEATURE_UNSLOP ?? 'false',
    },
  },
});
