import { Routes } from '@/utils/routes';
import { Locator, Page } from '@playwright/test';
import { step } from '@/utils/stepDecorator';

export class ArticlePage {
  readonly page: Page;
  readonly title: Locator;
  readonly editLink: Locator;
  readonly deleteButton: Locator;
  readonly commentInput: Locator;
  readonly postCommentButton: Locator;
  readonly commentBodies: Locator;

  constructor(page: Page) {
    this.page = page;
    this.title = page.getByRole('heading', { level: 1 });
    this.editLink = page.getByRole('link', { name: 'Edit Article' });
    this.deleteButton = page.getByRole('button', { name: 'Delete Article' });
    this.commentInput = page.getByPlaceholder('Write a comment...');
    this.postCommentButton = page.getByRole('button', { name: 'Post Comment' });
    this.commentBodies = page.locator('app-article-comment .card-text');
  }

  @step('Open article page')
  async open(slug: string): Promise<void> {
    await this.page.goto(Routes.article(slug));
  }

  @step('Add comment')
  async addComment(text: string): Promise<void> {
    await this.commentInput.fill(text);
    await this.postCommentButton.click();
  }
}
