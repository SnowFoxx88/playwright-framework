import { test, expect } from '@/fixtures/test-fixtures';

test('home page shows the conduit.com banner', async ({ homePage }) => {
  await homePage.open();

  await expect(homePage.bannerHeading).toBeVisible();
  await expect(homePage.articleCards.first()).toBeVisible();
});
