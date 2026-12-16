import { expect, test, type Page } from '@playwright/test';

/** Node's process.env, without pulling in @types/node for one value. */
declare const process: { env: Record<string, string | undefined> };

const SUPABASE = 'https://e2e-fake.supabase.co';
const UNSLOP = process.env.VITE_FEATURE_UNSLOP === 'true';

/** Fakes the two Supabase endpoints the site uses, plus the Realtime socket. */
async function mockSupabase(page: Page, state: { count: number; rpcBodies: unknown[] }) {
  await page.route(`${SUPABASE}/rest/v1/petition_stats*`, (route) =>
    route.fulfill({ json: { count: state.count }, headers: { 'access-control-allow-origin': '*' } }),
  );
  await page.route(`${SUPABASE}/rest/v1/rpc/sign_petition`, async (route) => {
    if (route.request().method() === 'OPTIONS') {
      return route.fulfill({
        status: 204,
        headers: { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': 'POST' },
      });
    }
    state.rpcBodies.push(route.request().postDataJSON());
    state.count += 1;
    return route.fulfill({ json: { status: 'ok', count: state.count }, headers: { 'access-control-allow-origin': '*' } });
  });
  await page.routeWebSocket(/realtime\/v1\/websocket/, () => {
    // Accept the socket and stay silent; the count comes from the REST mock.
  });
}

test('sign -> 10s unslop -> thank-you -> refresh stays clean', async ({ page }, testInfo) => {
  test.skip(!UNSLOP, 'unslop feature is off (set VITE_FEATURE_UNSLOP=true)');
  const state = { count: 41, rpcBodies: [] as unknown[] };
  await mockSupabase(page, state);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  const html = page.locator('html');
  await expect(html).toHaveAttribute('data-theme', 'slop');
  await page.screenshot({ path: testInfo.outputPath('1-hero-slop.png') });

  const count = page.locator('.petition__count');
  await expect(count).toHaveAttribute('data-count', '41');

  const button = page.getByRole('button', { name: /sign to end the slop/i });
  await button.scrollIntoViewIfNeeded();
  await expect(button).toBeVisible();
  await page.waitForTimeout(1200); // let entrance animations settle for the screenshot
  await page.screenshot({ path: testInfo.outputPath('2-petition-slop.png') });

  const clickedAt = Date.now();
  // The button wobbles forever on purpose, so Playwright's "stable" check never passes.
  await button.click({ force: true });

  await expect(page.locator('.petition__signed')).toBeVisible();
  await expect(count).toHaveAttribute('data-count', '42');
  expect(state.rpcBodies).toHaveLength(1);
  const body = state.rpcBodies[0] as { p_visitor_id: string; p_fp_hash: string };
  expect(body.p_visitor_id).toMatch(/^[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/);
  expect(body.p_fp_hash).toMatch(/^[0-9a-f]{64}$/);

  // Mid-way the page is still the slop theme, partially calmed down.
  await page.waitForTimeout(3000);
  await expect(html).toHaveAttribute('data-theme', 'slop');
  await page.screenshot({ path: testInfo.outputPath('3-mid-unslop.png') });

  const thanks = page.locator('.thanks');
  await expect(thanks).toBeVisible({ timeout: 15_000 });
  await expect(html).toHaveAttribute('data-theme', 'clean');
  await expect.poll(async () => Number(await thanks.evaluate((el) => getComputedStyle(el).opacity)), { timeout: 5000 }).toBe(1);
  const elapsed = (Date.now() - clickedAt) / 1000;
  expect(elapsed).toBeGreaterThan(9);
  expect(elapsed).toBeLessThan(13);
  await page.screenshot({ path: testInfo.outputPath('4-thanks-clean.png') });

  // Refresh: still clean, no button, live count still shown.
  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'clean');
  await expect(page.getByRole('button', { name: /sign to end the slop/i })).toHaveCount(0);
  await expect(page.locator('.petition__signed')).toBeVisible();
  await expect(count).toHaveAttribute('data-count', '42');
  expect(state.rpcBodies).toHaveLength(1);
  await page.screenshot({ path: testInfo.outputPath('5-reload-clean-full.png'), fullPage: true });

  expect(errors).toEqual([]);
});

test('unslop off: signing counts once and the page stays slop', async ({ page }) => {
  test.skip(UNSLOP, 'unslop feature is on');
  const state = { count: 41, rpcBodies: [] as unknown[] };
  await mockSupabase(page, state);
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));

  await page.goto('/');
  const html = page.locator('html');
  const count = page.locator('.petition__count');
  await expect(count).toHaveAttribute('data-count', '41');
  const button = page.getByRole('button', { name: /sign to end the slop/i });
  await button.scrollIntoViewIfNeeded();
  await button.click({ force: true });

  await expect(page.locator('.petition__signed')).toBeVisible();
  await expect(count).toHaveAttribute('data-count', '42');
  expect(state.rpcBodies).toHaveLength(1);
  await page.waitForTimeout(2000);
  await expect(html).toHaveAttribute('data-theme', 'slop');
  await expect(page.locator('.thanks')).toBeHidden();

  await page.reload();
  await expect(html).toHaveAttribute('data-theme', 'slop');
  await expect(page.getByRole('button', { name: /sign to end the slop/i })).toHaveCount(0);
  await expect(page.locator('.petition__signed')).toBeVisible();
  expect(state.rpcBodies).toHaveLength(1);
  expect(errors).toEqual([]);
});

test('full slop page renders every section without errors', async ({ page }, testInfo) => {
  await mockSupabase(page, { count: 7, rpcBodies: [] });
  const errors: string[] = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));

  await page.goto('/');
  await page.waitForTimeout(2500); // hero entrance finishes
  await page.screenshot({ path: testInfo.outputPath('section-hero.png') });
  for (const id of ['message', 'wall', 'petition']) {
    await page.locator(`#${id}`).scrollIntoViewIfNeeded();
    await page.waitForTimeout(900);
    await page.screenshot({ path: testInfo.outputPath(`section-${id}.png`) });
  }
  expect(errors).toEqual([]);
});
