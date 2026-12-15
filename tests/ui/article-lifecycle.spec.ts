import { test, expect } from '@/fixtures/test-fixtures';
import { buildArticle } from '@/data/factories';

test.describe('Article lifecycle @smoke', () => {
  test('author can create, edit, comment on and delete an article', async ({
    page,
    homePage,
    header,
    editorPage,
    articlePage,
    cleanup,
  }) => {
    const article = buildArticle();
    const comment = `Nice write-up ${Date.now()}`;

    await homePage.open();
    await header.newArticleLink.click();

    await editorPage.publish(article);

    const slug = new URL(page.url()).pathname.split('/').pop() ?? '';
    cleanup.track(slug);

    await expect(articlePage.title).toHaveText(article.title);

    await articlePage.editLink.last().click();
    await editorPage.bodyInput.fill('Updated body after review');
    await editorPage.publishButton.click();
    await expect(articlePage.title).toHaveText(article.title);

    await articlePage.addComment(comment);
    await expect(articlePage.commentBodies.last()).toHaveText(comment);

    await articlePage.deleteButton.first().click();
  });
});
