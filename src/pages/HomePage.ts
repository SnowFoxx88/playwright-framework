import { Routes } from '@/utils/routes';
import { Locator, Page } from '@playwright/test';
import { step } from '@/utils/stepDecorator';

export class HomePage {
  readonly page: Page;
  readonly bannerHeading: Locator;
  readonly globalFeedTab: Locator;
  readonly articleCards: Locator;

  constructor(page: Page) {
    this.page = page;
    this.bannerHeading = page.locator('app-layout-header').getByRole('link', { name: 'conduit' });
    this.globalFeedTab = page.getByText('Global Feed');
    this.articleCards = page.locator('.article-preview');
  }

  @step('Open home page')
  async open(): Promise<void> {
    await this.page.goto(Routes.home);
  }
}
