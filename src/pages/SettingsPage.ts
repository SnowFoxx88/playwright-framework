import { Routes } from '@/utils/routes';
import { Locator, Page } from '@playwright/test';
import { step } from '@/utils/stepDecorator';

export class SettingsPage {
  readonly page: Page;
  readonly heading: Locator;
  readonly bioInput: Locator;
  readonly saveButton: Locator;
  readonly logoutButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.heading = page.getByRole('heading', { name: 'Your Settings' });
    this.bioInput = page.getByPlaceholder('Short bio about you');
    this.saveButton = page.getByRole('button', { name: 'Update Settings' });
    this.logoutButton = page.getByRole('button', { name: 'Or click here to logout.' });
  }

  @step('Open settings page')
  async open(): Promise<void> {
    await this.page.goto(Routes.settings);
  }

  @step('update bio')
  async updateBio(bio: string): Promise<void> {
    await this.bioInput.fill(bio);
    await this.saveButton.click();
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }
}
