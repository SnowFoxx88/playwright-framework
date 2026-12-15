import { test, expect } from '@/fixtures/test-fixtures';

test.describe('Settings', () => {
  test('authenticated user can open settings @smoke', async ({ settingsPage }) => {
    await settingsPage.open();

    await expect(settingsPage.heading).toBeVisible();
  });

  test('user can log out @smoke', async ({ page, settingsPage, header }) => {
    await settingsPage.open();
    await settingsPage.logout();

    await expect(page).toHaveURL('/');
    await expect(header.signInLink).toBeVisible();
  });
});
