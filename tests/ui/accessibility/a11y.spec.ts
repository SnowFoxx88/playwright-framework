import { test, expect } from '@/fixtures/test-fixtures';

test('home page shows the conduit.com banner @a11y', async ({
  homePage,
  expectNoSeriousViolations,
}) => {
  await homePage.open();
  await expect(homePage.bannerHeading).toBeVisible();
  await expect(homePage.articleCards.first()).toBeVisible();
  await expectNoSeriousViolations();
});
