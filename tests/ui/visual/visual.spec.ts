import { test, expect } from '@/fixtures/test-fixtures';

test('home page shows the conduit.com banner @visual', async ({ homePage, page }) => {
  await homePage.open();

  // change style for comparison
  await page.addStyleTag({ content: 'body { background: #ff0000 }' });
  await expect(homePage.bannerHeading).toHaveScreenshot('banner-header.png');
});
