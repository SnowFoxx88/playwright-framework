# Playwright Test Framework — Conduit

End-to-end and API test framework for the [Conduit](https://conduit.bondaracademy.com)
demo application, built with TypeScript, Playwright, and pnpm.

## Tech Stack

- [Playwright](https://playwright.dev/) 1.65 (Chromium only)
- TypeScript 5.9
- pnpm 12
- [zod](https://zod.dev/) for environment validation and API response schemas
- [@faker-js/faker](https://fakerjs.dev/) for test data factories
- ESLint 10 + Prettier + Husky + lint-staged

## Prerequisites

- Node.js 20 or newer
- pnpm 12 (`corepack enable` or install globally)

## Getting Started

1. Install dependencies:

   ```bash
   pnpm install
   ```

2. Install the Chromium browser:

   ```bash
   pnpm exec playwright install chromium
   ```

3. Create your local environment file by copying `.env.example` to `.env.local` and fill in the
   test account credentials. Use a unique username and email — the setup step registers the account
   automatically on first run if it does not exist yet.

   ```powershell
   Copy-Item .env.example .env.local
   ```

4. Run the tests:

   ```bash
   pnpm test
   ```

`.env.local` is gitignored. `src/utils/env.ts` loads `.env.local` first, then `.env`, and validates
all variables with zod at startup.

## Environment Variables

| Variable       | Description                                                                                                    |
| -------------- | -------------------------------------------------------------------------------------------------------------- |
| `BASE_URL`     | Base URL of the Conduit UI. Default: `https://conduit.bondaracademy.com`                                       |
| `API_URL`      | Base URL of the Conduit API, including the `/api/` path. Default: `https://conduit-api.bondaracademy.com/api/` |
| `E2E_USERNAME` | Username of the test account (min. 3 characters)                                                               |
| `E2E_EMAIL`    | Email of the test account                                                                                      |
| `E2E_PASSWORD` | Password of the test account (min. 8 characters)                                                               |

> `API_URL` must end with a trailing slash. API paths are written without a leading slash
> (`users`, `articles`) so they resolve to `.../api/users`, not `.../users`.

## Test Commands

| Command            | Description                      |
| ------------------ | -------------------------------- |
| `pnpm test`        | Run all tests in all projects    |
| `pnpm test:ui`     | Run UI tests (`tests/ui`)        |
| `pnpm test:api`    | Run API tests (`tests/api`)      |
| `pnpm test:smoke`  | Run tests tagged `@smoke`        |
| `pnpm test:headed` | Run tests with a visible browser |
| `pnpm report`      | Open the last HTML report        |

Run a single spec or project:

```bash
pnpm exec playwright test tests/ui/settings.spec.ts
pnpm exec playwright test --project=api
```

## Quality Checks

| Command             | Description                       |
| ------------------- | --------------------------------- |
| `pnpm typecheck`    | TypeScript check (`tsc --noEmit`) |
| `pnpm lint`         | ESLint over the repo              |
| `pnpm lint:fix`     | ESLint with auto-fix              |
| `pnpm format`       | Prettier write                    |
| `pnpm format:check` | Prettier check                    |

Husky runs `lint-staged` on pre-commit, applying ESLint and Prettier to staged files.

## Project Structure

```text
.
├── src/
│   ├── api/          # HttpClient, zod schemas, typed API clients (auth, articles)
│   ├── components/   # Shared UI components (HeaderComponent)
│   ├── data/         # Test data factories
│   ├── fixtures/     # Custom Playwright fixtures (pages, API clients, auth token)
│   ├── pages/        # Page Objects (Home, Login, Editor, Article, Settings, Profile)
│   └── utils/        # env validation, routes, constants, logger, domain types
├── tests/
│   ├── auth.setup.ts # Setup project: logs in / registers and writes storage state
│   ├── api/          # API specs
│   └── ui/           # UI specs
├── playwright.config.ts
├── tsconfig.json
└── eslint.config.mjs
```

## Architecture

### Authentication

- **UI tests** run in the `ui` project, which depends on the `setup` project. `tests/auth.setup.ts`
  logs in through the API (or registers the account if it does not exist yet) and writes the browser
  state, including `localStorage.jwtToken`, to `playwright.auth/user.json`. The file is gitignored
  and regenerated on every run.
- **API tests** run in the `api` project without a stored browser state. The worker-scoped `token`
  fixture logs in once per worker through `AuthApi`; the `api` fixture creates a request context with
  the `Authorization: Token <token>` header.

### Fixtures

Import `test` and `expect` from `@/fixtures/test-fixtures` in specs. The custom `test` extends the
Playwright base with:

- Page Object fixtures: `header`, `homePage`, `loginPage`, `editorPage`, `articlePage`,
  `settingsPage`, `profilePage`
- API fixtures: `api.auth` and `api.articles`, already authenticated
- Worker-scoped `token`

### API Layer

`HttpClient` wraps `APIRequestContext`, parses responses with zod schemas, and throws descriptive
errors on unexpected status codes or payload shapes. `AuthApi` and `ArticlesApi` expose typed
methods on top of it.

### Configuration

- Fully parallel execution, HTML + list reporters locally, JSON reporter added in CI
- `trace: 'on-first-retry'`, screenshots on failure, video disabled
- Expect timeout 7 s, action timeout 10 s, navigation timeout 20 s
- Path alias `@/*` → `src/*` (configured in `tsconfig.json`)

## Conventions

- UI navigation uses relative paths and the `Routes` helper (`src/utils/routes.ts`).
- Prefer role- and label-based locators and web-first assertions (`await expect(locator)...`).
- Avoid `page.waitForTimeout` and hard-coded waits.
- Never commit `.env.local`, `playwright.auth/`, reports, or test results.
- The Conduit demo is a shared database: generate unique data with the helpers in
  `src/data/factories.ts`.
