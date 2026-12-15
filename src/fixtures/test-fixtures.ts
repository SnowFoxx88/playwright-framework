import { test as base } from '@playwright/test';
import { HeaderComponent } from '@/components/HeaderComponent';
import { ArticlePage } from '@/pages/ArticlePage';
import { EditorPage } from '@/pages/EditorPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { SettingsPage } from '@/pages/SettingsPage';
import { ArticlesApi } from '@/api/articles.api';
import { AuthApi } from '@/api/auth.api';
import { HttpClient } from '@/api/http-client';
import { env } from '@/utils/env';
import { logger } from '@/utils/logger';

interface PageFixtures {
  header: HeaderComponent;
  homePage: HomePage;
  loginPage: LoginPage;
  editorPage: EditorPage;
  articlePage: ArticlePage;
  settingsPage: SettingsPage;
  profilePage: ProfilePage;
}

interface ApiFixtures {
  api: {
    auth: AuthApi;
    articles: ArticlesApi;
  };
  cleanup: { track: (slug: string) => void };
}

interface WorkerFixtures {
  token: string;
}

export const test = base.extend<PageFixtures & ApiFixtures, WorkerFixtures>({
  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  editorPage: async ({ page }, use) => {
    await use(new EditorPage(page));
  },
  articlePage: async ({ page }, use) => {
    await use(new ArticlePage(page));
  },
  settingsPage: async ({ page }, use) => {
    await use(new SettingsPage(page));
  },
  profilePage: async ({ page }, use) => {
    await use(new ProfilePage(page));
  },
  token: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({ baseURL: env.API_URL });
      const authApi = new AuthApi(new HttpClient(context));
      try {
        const user = await authApi.login(env.E2E_EMAIL, env.E2E_PASSWORD);
        logger.info('API login successfully.');
        await use(user.token);
      } finally {
        await context.dispose();
      }
    },
    { scope: 'worker' },
  ],
  api: async ({ playwright, token }, use) => {
    const context = await playwright.request.newContext({
      baseURL: env.API_URL,
      extraHTTPHeaders: { Authorization: `Token ${token}` },
    });

    try {
      const http = new HttpClient(context);
      await use({ auth: new AuthApi(http), articles: new ArticlesApi(http) });
    } finally {
      await context.dispose();
    }
  },
  cleanup: async ({ api }, use) => {
    const slugs: string[] = [];

    await use({
      track: (slug: string) => {
        slugs.push(slug);
      },
    });

    for (const slug of slugs) {
      try {
        await api.articles.remove(slug);
      } catch {
        // already deleted by the test itself — nothing to clean up
      }
    }
  },
});

export { expect } from '@playwright/test';
