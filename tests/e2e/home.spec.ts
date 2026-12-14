import { test, expect } from '@playwright/test';

test('home page shows the conduit banner', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Conduit/i);
  await expect(page.getByRole('heading', { level: 1, name: 'conduit' })).toBeVisible();
});
