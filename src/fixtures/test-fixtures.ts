import { expect, test as base } from '@playwright/test';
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
import { AxeBuilder } from '@axe-core/playwright';

// ---------------------------------------------------------------------------
// Fixture types
// ---------------------------------------------------------------------------

/** Playwright fixtures for automated accessibility checks. */
type AxeFixture = {
  makeAxeBuilder: () => AxeBuilder;
  expectNoSeriousViolations: () => Promise<void>;
};

/** Page objects and reusable UI fragments injected per test. */
type PageFixtures = {
  header: HeaderComponent;
  homePage: HomePage;
  loginPage: LoginPage;
  editorPage: EditorPage;
  articlePage: ArticlePage;
  settingsPage: SettingsPage;
  profilePage: ProfilePage;
};

/** API clients and test-data cleanup helpers. */
type ApiFixtures = {
  api: {
    auth: AuthApi;
    articles: ArticlesApi;
  };
  /** Registers a created article slug for deletion after the test. */
  cleanup: { track: (slug: string) => void };
};

/** Auth token shared across all tests in a worker. */
type WorkerFixtures = {
  token: string;
};

// ---------------------------------------------------------------------------
// Fixtures
// ---------------------------------------------------------------------------

export const test = base.extend<PageFixtures & ApiFixtures & AxeFixture, WorkerFixtures>({
  // --- Page objects ---------------------------------------------------------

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

  // --- Worker-scoped API auth ----------------------------------------------

  /** Logs in once per worker via the API and exposes the auth token. */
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

  // --- API clients ----------------------------------------------------------

  /** Authenticated API clients for seeding and cleaning up test data. */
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

  // --- Test-data cleanup ----------------------------------------------------

  /** Deletes every tracked article after the test; ignores already-deleted ones. */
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

  // --- Accessibility --------------------------------------------------------

  /** Creates a fresh AxeBuilder preconfigured with the project's WCAG tags. */
  makeAxeBuilder: async ({ page }, use) => {
    const makeAxeBuilder = () =>
      new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa']);

    await use(makeAxeBuilder);
  },

  /** Runs axe and fails on critical/serious violations. */
  expectNoSeriousViolations: async ({ makeAxeBuilder }, use) => {
    await use(async () => {
      const results = await makeAxeBuilder().analyze();

      const serious = results.violations.filter(
        (violation) => violation.impact === 'critical' || violation.impact === 'serious',
      );

      if (results.violations.length > 0) {
        await test.info().attach('accessibility-scan-results', {
          body: JSON.stringify(results.violations, null, 2),
          contentType: 'application/json',
        });
      }

      const details = serious
        .map((violation) => `${violation.id} (${violation.impact}): ${violation.description}`)
        .join('\n');

      expect(serious, details).toEqual([]);
    });
  },
});

export { expect } from '@playwright/test';
