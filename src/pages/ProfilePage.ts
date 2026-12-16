import { Locator, Page } from '@playwright/test';

export class ProfilePage {
  readonly usernameHeading: Locator;
  readonly bio: Locator;

  constructor(readonly page: Page) {
    this.usernameHeading = page.getByRole('heading', { level: 4 });
    this.bio = page.locator('.user-info p');
  }
}
