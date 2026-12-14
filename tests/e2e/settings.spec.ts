import { test, expect } from '@playwright/test';

test.describe('Settings', () => {
  test('authenticated user can open settings @smoke', async ({ page }) => {
    await page.goto('/settings');

    await expect(page.getByRole('heading', { name: 'Your Settings' })).toBeVisible();
  });
});
