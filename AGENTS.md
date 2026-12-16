# Project conventions

Playwright + TypeScript test framework for Conduit (https://conduit.bondaracademy.com).
API: https://conduit-api.bondaracademy.com/api. Token lives in localStorage under `jwtToken`;
authenticated API calls use the header `Authorization: Token <token>`.

## Layout

- `src/pages` — one standalone page-object class per screen (no `BasePage`), constructed with
  `constructor(readonly page: Page)`; some actions use `@step` from `src/utils/stepDecorator.ts`.
- `src/components` — reusable fragments (currently `HeaderComponent`).
- `src/api` — `HttpClient` (parses responses with zod, throws on non-2xx), zod schemas and endpoint
  classes (`AuthApi`, `ArticlesApi`).
- `src/data` — faker factories (`buildArticle()`, `buildUser()`). Never hardcode entity test data in
  specs.
- `src/fixtures` — custom fixtures (`test-fixtures.ts`: page objects, `api`, worker-scoped `token`,
  `cleanup`). Specs import `test`/`expect` from `@/fixtures/test-fixtures`, never from
  `@playwright/test` (the only exception is `tests/auth.setup.ts`).
- `src/utils` — env validation (`env.ts`), `Routes` helper, logger, domain types, step decorator.
- `tests/ui` — UI specs. `tests/api` — API specs. `tests/auth.setup.ts` — setup project: logs in or
  registers the test account and writes `playwright.auth/user.json` (storageState with `jwtToken`);
  it is a dependency of both the `ui` and `api` projects.

## Rules

1. Locators: role + name first, then placeholder/label, then CSS. No XPath, no `nth-child`, no
   auto-generated selectors.
2. Assertions: web-first only (`await expect(locator)...`). Never read text and compare manually.
3. Data: `buildArticle()` / `buildUser()` for every created article or user. Article titles include
   a UUID suffix. Other ad-hoc values (e.g. bio, comment) must still be unique per test.
4. Cleanup: register every created article in the `cleanup` fixture via `cleanup.track(slug)` right
   after creation. The fixture deletes tracked slugs through `api.articles.remove()` after the test
   and ignores already-deleted articles. Deleting an article also removes its comments. A test that
   leaves data behind is a bug.
5. Shared state: never assert on global feeds, counts, or "latest article". Assert only on data the
   test created.
6. Auth: UI specs start logged in via `storageState`. Use
   `test.use({ storageState: { cookies: [], origins: [] } })` for anonymous flows. API specs use the
   authenticated `api` fixture (worker-scoped API login).
7. Tags: `@smoke` for the PR subset, nothing else unless agreed. The CI workflow runs `@smoke` on
   pull requests and the full suite on nightly schedule / manual dispatch.
8. No new dependency without a stated reason.

## Commands

- `pnpm test` — full suite (all projects)
- `pnpm run test:smoke` — `@smoke` only
- `pnpm run test:api` / `pnpm run test:ui` / `pnpm run test:headed`
- `pnpm run report` — open the last HTML report
- `pnpm run typecheck`, `pnpm run lint`, `pnpm run lint:fix`
- `pnpm run format`, `pnpm run format:check`
- Pre-commit hook (Husky) runs `lint-staged` (ESLint `--fix` + Prettier `--write` on staged files)
  and `pnpm typecheck`. In PowerShell, quote `@smoke` when calling Playwright directly:
  `pnpm exec playwright test --grep '@smoke' --list`.

Package manager is **pnpm only** (`packageManager: pnpm@12.29.0`). Never run `npm install` here; it
creates a `package-lock.json` and a second dependency tree. A new dependency needs `pnpm add`, a
lockfile diff in the same commit, and a stated reason.

## Known app quirks

- Logout is on `/settings`, not in the header. Button text: "Or click here to logout."
- Login and register share a component; register adds a `Username` field.
- Deleting a comment is icon-only (no accessible name); prefer API cleanup or rely on deleting the
  parent article. `ArticlesApi` currently has no `deleteComment()` method.
- Invalid credentials → 403, missing token → 401, duplicate registration → 422.
- API paths are relative without a leading slash (`users`, `articles`); `API_URL` ends with `/api/`.
