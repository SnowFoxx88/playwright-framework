import { test, expect } from '@/fixtures/test-fixtures';
import { env } from '@/utils/env';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication @smoke', () => {
  test('anonymous visitor sees sign in and sign up', async ({ header, homePage }) => {
    await homePage.open();

    await expect(header.signInLink).toBeVisible();
    await expect(header.signUpLink).toBeVisible();
    await expect(header.newArticleLink).toBeHidden();
  });

  test('user can sign in with valid credentials', async ({ loginPage, header }) => {
    await test.step('login process', async ({}) => {
      await loginPage.open();
      await loginPage.signIn(env.E2E_EMAIL, env.E2E_PASSWORD);
      await expect(header.newArticleLink).toBeVisible();
    });
  });

  test('invalid password shows an error and keeps the user logged out', async ({
    page,
    loginPage,
    header,
  }) => {
    await loginPage.open();
    await loginPage.signIn(env.E2E_EMAIL, 'definitely-not-the-password');

    await expect(header.signInLink).toBeVisible();
    await expect(page.getByText(/email or password is invalid/i)).toBeVisible();
  });
});
