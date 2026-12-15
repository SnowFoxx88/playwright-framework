import { Routes } from '@/utils/routes';
import { Locator, Page } from '@playwright/test';
import { step } from '@/utils/stepDecorator';

export class LoginPage {
  readonly page: Page;
  readonly emailInput: Locator;
  readonly passwordInput: Locator;
  readonly signInButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.emailInput = page.getByPlaceholder('Email');
    this.passwordInput = page.getByPlaceholder('Password');
    this.signInButton = page.getByRole('button', { name: 'Sign in' });
  }

  @step('Open login page')
  async open(): Promise<void> {
    await this.page.goto(Routes.login);
  }

  @step('Sign in process')
  async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}
