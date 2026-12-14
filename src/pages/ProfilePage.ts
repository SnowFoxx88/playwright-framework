import { Locator, Page } from '@playwright/test';

export class ProfilePage {
  readonly page: Page;
  readonly usernameHeading: Locator;
  readonly bio: Locator;

  constructor(page: Page) {
    this.page = page;
    this.usernameHeading = page.getByRole('heading', { level: 4 });
    this.bio = page.locator('.user-info p');
  }
}
