import { test, expect } from '@/fixtures/test-fixtures';

test.describe('API health @smoke', () => {
  test('returns tags', async ({ api }) => {
    const tags = await api.articles.tags();

    expect(tags.length).toBeGreaterThan(0);
  });

  test('returns a list of articles', async ({ api }) => {
    const result = await api.articles.list(3);

    expect(result.articles.length).toBeGreaterThan(0);
    expect(result.articles.length).toBeLessThanOrEqual(3);
    expect(result.count).toBeGreaterThanOrEqual(result.articles.length);
  });
});
