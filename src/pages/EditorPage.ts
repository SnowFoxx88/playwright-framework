import { Routes } from '@/utils/routes';
import { type ArticleInput } from '@/utils/types';
import { Locator, Page } from '@playwright/test';
import { step } from '@/utils/stepDecorator';

export class EditorPage {
  readonly page: Page;
  readonly titleInput: Locator;
  readonly descriptionInput: Locator;
  readonly bodyInput: Locator;
  readonly tagsInput: Locator;
  readonly publishButton: Locator;

  constructor(page: Page) {
    this.page = page;
    this.titleInput = page.getByPlaceholder('Article Title');
    this.descriptionInput = page.getByPlaceholder("What's this article about?");
    this.bodyInput = page.getByPlaceholder('Write your article (in markdown)');
    this.tagsInput = page.getByPlaceholder('Enter tags');
    this.publishButton = page.getByRole('button', { name: 'Publish Article' });
  }

  @step('Open editor page')
  async open(): Promise<void> {
    await this.page.goto(Routes.editor);
  }

  @step('Publish articles')
  async publish(article: ArticleInput): Promise<void> {
    await this.titleInput.fill(article.title);
    await this.descriptionInput.fill(article.description);
    await this.bodyInput.fill(article.body);

    for (const tag of article.tagList) {
      await this.tagsInput.fill(tag);
      await this.tagsInput.press('Enter');
    }

    await this.publishButton.click();
  }
}
