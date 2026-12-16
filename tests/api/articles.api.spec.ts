import { test, expect } from '@/fixtures/test-fixtures';
import { buildArticle } from '@/data/factories';
import { env } from '@/utils/env';

test.describe('Articles API @smoke', () => {
  test('creates, reads, updates and deletes an article', async ({ api, cleanup }) => {
    const input = buildArticle();

    const created = await api.articles.create(input);
    cleanup.track(created.slug);

    expect(created.title).toBe(input.title);

    const fetched = await api.articles.get(created.slug);
    expect(fetched.slug).toBe(created.slug);

    const updated = await api.articles.update(created.slug, { body: 'Updated body' });
    expect(updated.body).toBe('Updated body');

    const response = await api.articles.remove(created.slug);
    await expect(response).toBeOK();
  });

  test('adds and lists comments', async ({ api, cleanup }) => {
    const article = await api.articles.create(buildArticle());
    cleanup.track(article.slug);

    const comment = await api.articles.addComment(article.slug, 'API comment');
    const comments = await api.articles.comments(article.slug);

    expect(comments.map((item) => item.id)).toContain(comment.id);
  });

  test('rejects creating an article without a token', async ({ playwright }) => {
    const anonymous = await playwright.request.newContext({ baseURL: env.API_URL });

    try {
      const response = await anonymous.post('articles', {
        data: { article: buildArticle() },
      });

      expect(response.status()).toBe(401);
    } finally {
      await anonymous.dispose();
    }
  });
});
