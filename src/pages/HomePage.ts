import { Routes } from '@/utils/routes';
import { Locator, Page } from '@playwright/test';
import { step } from '@/utils/stepDecorator';

export class HomePage {
  readonly bannerHeading: Locator;
  readonly globalFeedTab: Locator;
  readonly articleCards: Locator;

  constructor(readonly page: Page) {
    this.bannerHeading = page
      .locator('app-layout-header')
      .getByRole('link', { name: 'conduit.com' });
    this.globalFeedTab = page.getByText('Global Feed');
    this.articleCards = page.locator('.article-preview');
  }

  @step('Open home page')
  async open() {
    await this.page.goto(Routes.home);
  }
}
