# Playwright Framework — Build Plan

A guided, wave-by-wave build plan for a Playwright + TypeScript test framework against
[Conduit](https://conduit.bondaracademy.com).

**This document is the deliverable.** I do not write framework code. You build it, one wave at a
time, and I review it.

---

## How to use this plan

1. Work the waves **in order**. Wave N+1 does not start until the checkpoint of wave N is green.
2. Every wave has: goal → why → concepts → steps → verification → self-check → commit.
3. When a wave is green, commit it and tell me: `wave N done` plus the output of the verify
   command. I review the diff and answer questions before you continue.
4. Never guess a selector. If a locator is not in this plan, inspect the real DOM
   (`pnpm exec playwright codegen`, Playwright MCP, or DevTools).
5. Code blocks are complete files unless a block is marked "add" or "replace".

Estimated total effort: **8–12 hours** spread over several sessions. Each wave is 30–90 minutes.

---

## Working agreement

| Topic              | Rule                                                                                  |
| ------------------ | ------------------------------------------------------------------------------------- |
| Who writes code    | You. I review, debug, explain, and only write code on explicit request.               |
| Scope              | One wave per review cycle. No drive-by refactors.                                     |
| Definition of done | Checkpoint green + self-check answered + commit made.                                 |
| Stuck rule         | If a checkpoint is red for more than 20 minutes, stop and send me the failing output. |
| Documentation      | Everything in the repo is English. Chat can be German.                                |

---

## Locked decisions

These came out of the design interview. They are deliberately boring; do not "improve" them mid-build.

| #   | Decision                                                                 | Rationale                                                                          |
| --- | ------------------------------------------------------------------------ | ---------------------------------------------------------------------------------- |
| 1   | Greenfield repo, single pnpm package                                     | No monorepo until there is a second app                                            |
| 2   | Independent from the existing `flipper` framework                        | Its weight buys complexity before value                                            |
| 3   | Merged structure: image 1 for `src/`, image 2 for the agent layer        | Best of both                                                                       |
| 4   | Conduit (Bondar Academy) as SUT, API `conduit-api.bondaracademy.com/api` | Public, stable enough, has UI + API                                                |
| 5   | One environment, `BASE_URL` / `API_URL` with defaults                    | Conduit has no dev/stage                                                           |
| 6   | Fixed dedicated test account, bootstrapped via API                       | No manual registration, no account flood                                           |
| 7   | Auth via `storageState` with `localStorage.jwtToken`                     | That is how the app stores the token                                               |
| 8   | Chromium only                                                            | Add browsers when there is a reason                                                |
| 9   | No visual testing                                                        | Needs a stable baseline; none exists                                               |
| 10  | Plain TS specs, no BDD                                                   | Two layers of maintenance, zero stakeholders                                       |
| 11  | `html` + `list` reporters, no Allure, no JUnit                           | Nothing consumes JUnit yet                                                         |
| 12  | GitHub Actions: smoke on PR, full nightly                                | Foreign app breaks on its own schedule                                             |
| 13  | `@smoke` is a tag, not a folder                                          | Folders are for kinds of tests, tags for priority                                  |
| 14  | Planner agent only (opencode-native), no Generator/Healer yet            | Conventions first, automation second                                               |
| 15  | Faker data + API seeding + API cleanup                                   | Demo DB is shared with the world                                                   |
| 16  | pnpm + committed `pnpm-lock.yaml`, no `npm` scripts                      | Strict `node_modules` catches phantom dependencies; lockfile makes CI reproducible |

---

## Verified facts about the system under test

I inspected the app so you do not have to debug assumptions. These are facts, not guesses:

- UI: Angular SPA at `https://conduit.bondaracademy.com`, routes `/`, `/login`, `/register`,
  `/settings`, `/editor`, `/editor/:slug`, `/article/:slug`, `/profile/:username`.
- API: `https://conduit-api.bondaracademy.com/api`, RealWorld format
  (`{ "article": { ... } }`, `{ "user": { ... } }`).
- Token: stored in `localStorage` under the key **`jwtToken`**.
- Login and register share one component. Register adds a `Username` field; the submit button
  says `Sign in` / `Sign up`.
- **There is no logout in the header.** Logout lives on `/settings` as a button with the text
  `Or click here to logout.`
- Logged-in header: `Home`, `New Article`, `Settings`, `<username>`.
- Logged-out header: `Home`, `Sign in`, `Sign up`.
- Editor placeholders: `Article Title`, `What's this article about?`,
  `Write your article (in markdown)`, `Enter tags`; button `Publish Article`.
- Article page: links/buttons `Edit Article`, `Delete Article`, `Post Comment`; comment field
  placeholder `Write a comment...`; deleting a comment is an icon-only button (no text).
- Settings placeholders: `URL of profile picture`, `Username`, `Short bio about you`, `Email`,
  `New Password`; button `Update Settings`; heading `Your Settings`.
- Home page heading is the lowercase word `conduit`; document title is
  `Conduit | Practice Test Automation`; feed tabs are `Global Feed` / `Your Feed`; article cards
  use the class `article-preview`.
- Invalid credentials return **403**, missing/invalid token returns **401**, duplicate
  registration returns **422**.
- The demo DB is shared and persists. Everything you create must be cleaned up.

Add these to `AGENTS.md` in wave 9 — future agents should not rediscover them.

---

## Target structure

```
playwright-framework/
├─ .github/workflows/playwright.yml      # CI (wave 8)
├─ .opencode/agents/test-planner.md      # planner agent (wave 9)
├─ .vscode/mcp.json                      # Playwright MCP for agent exploration (wave 9)
├─ docs/
│  ├─ BUILD-PLAN.md                      # this file
│  └─ plans/                             # planner output (wave 9)
├─ scripts/
│  └─ auth.setup.ts                    # test account bootstrap + storage state (wave 3)
├─ src/
│  ├─ api/                               # HTTP client + zod schemas + endpoint clients (wave 5)
│  ├─ components/                        # reusable UI fragments (wave 4)
│  ├─ data/                              # faker factories (wave 5)
│  ├─ fixtures/                          # custom test fixtures (waves 4–6)
│  ├─ pages/                             # page objects (wave 4)
│  └─ utils/                             # env, routes, logger, constants, types (waves 1–2)
├─ tests/
│  ├─ api/                               # API specs (wave 7)
│  └─ e2e/                               # UI specs (waves 1, 3, 6)
├─ playwright.auth/                      # generated storage state (gitignored)
├─ .env.example
├─ .env.local                            # gitignored
├─ AGENTS.md                             # conventions for humans and agents (wave 9)
├─ README.md
├─ eslint.config.mjs
├─ package.json
├─ playwright.config.ts
└─ tsconfig.json
```

What is deliberately **not** there: `helpers/`, `lib/`, `tests/visual/`, `tests/smoke/`,
`reports/`, `reporting/`, `.github/agents/`.

---

## Progress tracker

- [ ] Wave 0 — Repo & tooling
- [ ] Wave 1 — Config & environment
- [ ] Wave 2 — Utilities
- [ ] Wave 3 — Auth bootstrap & storage state
- [ ] Wave 4 — Page objects & components
- [ ] Wave 5 — API layer & test data
- [ ] Wave 6 — UI specs
- [ ] Wave 7 — API specs
- [ ] Wave 8 — CI & reporting
- [ ] Wave 9 — Agents & documentation

---

# Wave 0 — Repo & tooling

**Goal:** a repository that type-checks, lints, and has Playwright installed.

**Why this wave first:** every later wave assumes `pnpm test`, `pnpm run lint` and path aliases work.
Fixing tooling after 40 files exist is a bad afternoon.

## Concepts you need

- **pnpm** is your package manager. It keeps one global content-addressable store and links packages
  from it, so `node_modules/` contains only what you actually declared. That strictness is the point:
  importing a package you never added fails locally instead of in CI. `pnpm-lock.yaml` is the exact
  dependency graph and is committed.
- **TypeScript strict mode** turns `undefined`-bugs into compile errors. It costs you five minutes
  now and saves you hours later.
- **ESLint** finds patterns like unused variables and forgotten `await`. **Prettier** only formats.
  They do not overlap; you need both.
- **husky + lint-staged** run ESLint and Prettier on the files you are about to commit, so broken
  code never reaches the repo.
- **Path alias** `@/…` means `src/…`. Playwright resolves it from `tsconfig.json`.

## Steps

### 0.1 Check pnpm, initialise git and the package

```powershell
pnpm --version
git init
pnpm init
```

If `pnpm --version` prints nothing, install it once: `npm install -g pnpm`. On this machine it is
already there (12.x), so the first command is just a sanity check.

pnpm is npm's strict cousin — same workflow, different verbs:

| npm                          | pnpm                                                    |
| ---------------------------- | ------------------------------------------------------- |
| `npm init -y`                | `pnpm init`                                             |
| `npm install`                | `pnpm install`                                          |
| `npm i -D x`                 | `pnpm add -D x`                                         |
| `npm ci`                     | `pnpm install --frozen-lockfile`                        |
| `npm run lint`               | `pnpm run lint` (or `pnpm lint`)                        |
| `npx playwright test`        | `pnpm exec playwright test` (or `pnpm playwright test`) |
| `npx @playwright/mcp@latest` | `pnpm dlx @playwright/mcp@latest`                       |

`pnpm exec` runs a binary from `node_modules/.bin`. `pnpm dlx` downloads a package into a temporary
store and runs it without adding it to the project — the pnpm equivalent of `uvx`.

### 0.2 Create `.gitignore`

```gitignore
node_modules/
playwright-report/
test-results/
blob-report/
playwright.auth/
.env
.env.local
*.local
# local reading aid for the build plan, not part of the framework
docs/plan-viewer.html
```

### 0.3 Install dependencies

```powershell
pnpm add -D @playwright/test typescript @types/node eslint @eslint/js typescript-eslint eslint-plugin-playwright eslint-config-prettier prettier husky lint-staged
pnpm add zod @faker-js/faker dotenv
pnpm exec playwright install chromium
```

> pnpm does not run dependency lifecycle scripts unless you allowlist them. If the install prints
> `Ignored build scripts: …`, nothing is broken here: Playwright downloads browsers through its CLI,
> not a postinstall hook. Run `pnpm approve-builds` only when a dependency really needs to compile.

After the install, `pnpm-lock.yaml` exists. Commit it with the rest of the wave — it is the file CI
installs from.

### 0.4 `tsconfig.json`

```json
{
  "compilerOptions": {
    "target": "ES2022",
    "lib": ["ES2022", "DOM"],
    "module": "commonjs",
    "moduleResolution": "node",
    "strict": true,
    "esModuleInterop": true,
    "skipLibCheck": true,
    "forceConsistentCasingInFileNames": true,
    "resolveJsonModule": true,
    "noEmit": true,
    "baseUrl": ".",
    "paths": {
      "@/*": ["src/*"]
    },
    "types": ["node"]
  },
  "include": ["src", "tests", "scripts", "playwright.config.ts"]
}
```

### 0.5 `eslint.config.mjs`

```js
import js from '@eslint/js';
import tseslint from 'typescript-eslint';
import playwright from 'eslint-plugin-playwright';
import prettier from 'eslint-config-prettier';

export default tseslint.config(
  {
    ignores: ['node_modules/**', 'playwright-report/**', 'test-results/**', 'playwright.auth/**'],
  },
  js.configs.recommended,
  ...tseslint.configs.recommended,
  {
    files: ['tests/**/*.ts'],
    ...playwright.configs['flat/recommended'],
  },
  prettier,
);
```

### 0.6 `.prettierrc` and `.prettierignore`

`.prettierrc`:

```json
{
  "semi": true,
  "singleQuote": true,
  "printWidth": 100,
  "trailingComma": "all"
}
```

`.prettierignore`:

```
node_modules
playwright-report
test-results
playwright.auth
pnpm-lock.yaml
```

### 0.7 `package.json` scripts

Add/replace the `scripts` block (keep the dependency versions pnpm wrote for you):

```json
{
  "scripts": {
    "test": "playwright test",
    "test:ui": "playwright test tests/uiui",
    "test:api": "playwright test tests/api",
    "test:smoke": "playwright test --grep @smoke",
    "test:headed": "playwright test --headed",
    "report": "playwright show-report",
    "typecheck": "tsc --noEmit",
    "lint": "eslint .",
    "lint:fix": "eslint . --fix",
    "format": "prettier --write .",
    "format:check": "prettier --check .",
    "prepare": "husky"
  },
  "lint-staged": {
    "*.ts": ["eslint --fix", "prettier --write"],
    "*.{json,md,yml,yaml}": ["prettier --write"]
  }
}
```

### 0.8 Activate the pre-commit hook

```powershell
pnpm exec husky init
```

`pnpm exec husky init` creates `.husky/pre-commit` containing `npm test` (husky hardcodes that
string, regardless of your package manager). Replace its content with:

```sh
pnpm exec lint-staged
```

## Verify

```powershell
pnpm exec playwright --version
pnpm run lint
```

Expected: a version like `1.65.x`, and ESLint exits with code 0 and no output.
`pnpm run typecheck` will fail right now with "no inputs found" — that is fine, wave 1 adds the
first TypeScript file.

## Self-check

1. What is the difference between ESLint and Prettier?
2. Why does `@/utils/env` resolve to `src/utils/env.ts`?
3. What does `noEmit: true` change about `tsc`?
4. Why is `pnpm-lock.yaml` committed while `node_modules/` is not?

<details><summary>Answers</summary>

1. ESLint finds suspicious patterns (unused code, missing `await`); Prettier only reformats.
2. `paths` maps `@/*` to `src/*` relative to `baseUrl` (the repo root), so `@/utils/env` → `./src/utils/env.ts`.
3. `tsc` only type-checks; it does not write `.js` files. Playwright transpiles tests itself.
4. The lockfile pins every exact version and resolution, so `pnpm install --frozen-lockfile` rebuilds
   the same tree on any machine. `node_modules/` is the result of that install, not the source of truth.

</details>

## Commit

```powershell
git add .
git commit -m "chore: scaffold repo with pnpm, typescript, eslint and playwright"
```

---

# Wave 1 — Config & environment

**Goal:** a working `playwright.config.ts`, validated environment variables, and one green UI test.

**Why:** configuration is where most framework pain starts. Do it once, deliberately, and the rest
is just code.

## Concepts you need

- **`baseURL`** lets specs call `page.goto('/login')` instead of absolute URLs.
- **A leading `/` means "from the host root", also for the API.** `API_URL` ends with `/api/`, so API
  paths are written **without** a leading slash: `'articles'`, not `'/articles'`. Use a leading slash
  only where the base URL has no path (the UI, where `BASE_URL` is a bare origin).
- **Projects** are independent test runs with their own settings. We start with `ui` and `api`.
- **`trace: 'on-first-retry'`** records a trace only when a test fails and is retried, so green runs
  stay fast and failing runs stay diagnosable.
- **zod** validates env vars at startup. A missing variable should fail in one second, not in test
  number 14.
- **dotenv** loads `.env.local` then `.env` into `process.env`. Values already set win, so real
  environment variables (CI) always beat local files.

## Steps

### 1.1 `.env.example`

```dotenv
BASE_URL=https://conduit.bondaracademy.com
API_URL=https://conduit-api.bondaracademy.com/api/
```

### 1.2 `.env.local`

Copy `.env.example` to `.env.local`. It is gitignored. In wave 3 you add credentials here.

### 1.3 `src/utils/env.ts`

```ts
import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const envSchema = z.object({
  BASE_URL: z.url().default('https://conduit.bondaracademy.com'),
  API_URL: z.url().default('https://conduit-api.bondaracademy.com/api/'),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(parsed.error.toString());
  throw new Error('Invalid environment variables. Check your .env.local file.');
}

export const env = parsed.data;
```

> On zod 3 use `z.string().url()` instead of `z.url()`.

### 1.4 `playwright.config.ts`

```ts
import { defineConfig, devices } from '@playwright/test';
import { env } from './src/utils/env';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? '50%' : undefined,
  reporter: process.env.CI
    ? [['list'], ['html', { open: 'never' }], ['json', { outputFile: 'test-results/results.json' }]]
    : [['list'], ['html', { open: 'never' }]],
  expect: { timeout: 7_000 },
  use: {
    baseURL: env.BASE_URL,
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'off',
    actionTimeout: 10_000,
    navigationTimeout: 20_000,
  },
  projects: [
    {
      name: 'ui',
      testDir: './tests/uiui',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'api',
      testDir: './tests/api',
      use: { baseURL: env.API_URL },
    },
  ],
});
```

### 1.5 `tests/e2e/home.spec.ts`

```ts
import { test, expect } from '@playwright/test';

test('home page shows the conduit.com banner', async ({ page }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/Conduit/i);
  await expect(page.getByRole('heading', { level: 1, name: 'conduit' })).toBeVisible();
});
```

## Verify

```powershell
pnpm run typecheck
pnpm exec playwright test tests/e2e/home.spec.ts
```

Expected: typecheck clean; `1 passed`. Then `pnpm run report` opens the HTML report.

## Self-check

1. Why does `page.goto('/')` work without the host?
2. What happens to a spec in `tests/e2e` when you run `--project=api`?
3. Why is the token/URL in `.env.local` rather than in `env.ts`?

<details><summary>Answers</summary>

1. The `ui` project sets `use.baseURL`; relative URLs resolve against it.
2. It is not collected — `testDir` of the `api` project is `./tests/api`.
3. Config files are committed; `.env.local` is ignored, so secrets and per-machine overrides stay out of git.

</details>

## Commit

```powershell
git add .
git commit -m "feat: add playwright config, env validation and first ui test"
```

---

# Wave 2 — Utilities

**Goal:** shared constants, routes, types, and a logger that later waves import.

**Why:** these four files are small, but they stop the classic drift where every spec invents its own
URL strings and type shapes.

## Concepts you need

- **`as const`** makes an object's values literal types, so `Routes.login` is exactly `'/login'`.
- **Domain types** describe the API payloads you actually touch. Keep them minimal — you are not
  mirroring the whole backend.
- **A logger** is a thin wrapper now, but it gives you one place to change later (CI annotations,
  file output) without touching specs.

## Steps

### 2.1 `src/utils/routes.ts`

```ts
export const Routes = {
  home: '/',
  login: '/login',
  register: '/register',
  settings: '/settings',
  editor: '/editor',
  article: (slug: string) => `/article/${slug}`,
  profile: (username: string) => `/profile/${username}`,
} as const;
```

### 2.2 `src/utils/constants.ts`

```ts
export const Tags = {
  smoke: '@smoke',
  regression: '@regression',
} as const;

export const StorageKeys = {
  token: 'jwtToken',
} as const;

export const AuthFile = 'playwright.auth/user.json';
```

### 2.3 `src/utils/types.ts`

```ts
export interface User {
  email: string;
  username: string;
  bio: string | null;
  image: string | null;
  token: string;
}

export interface Profile {
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
}

export interface ArticleInput {
  title: string;
  description: string;
  body: string;
  tagList: string[];
}

export interface Article extends ArticleInput {
  slug: string;
  createdAt: string;
  updatedAt: string;
  favorited: boolean;
  favoritesCount: number;
  author: Profile;
}

export interface Comment {
  id: number;
  body: string;
  createdAt: string;
  author: Profile;
}
```

### 2.4 `src/utils/logger.ts`

```ts
type Level = 'info' | 'warn' | 'error';

function write(level: Level, message: string, details?: unknown): void {
  const prefix = `[${new Date().toISOString()}] [${level}]`;
  if (details === undefined) {
    console.log(`${prefix} ${message}`);
    return;
  }
  console.log(`${prefix} ${message}`, details);
}

export const logger = {
  info: (message: string, details?: unknown) => write('info', message, details),
  warn: (message: string, details?: unknown) => write('warn', message, details),
  error: (message: string, details?: unknown) => write('error', message, details),
};
```

## Verify

```powershell
pnpm run typecheck
pnpm run lint
```

Both clean. No tests yet — this wave is infrastructure.

## Self-check

1. What breaks if you remove `as const` from `Routes`?
2. Why does `Article` extend `ArticleInput` instead of repeating its fields?
3. Where would you change log formatting for all specs at once?

<details><summary>Answers</summary>

1. Values widen to `string`, so route helpers lose their literal types and typos stop being caught.
2. The API returns the input fields plus metadata; extending keeps them in sync and documents the relationship.
3. In `logger.ts` — every consumer goes through one function.

</details>

## Commit

```powershell
git add .
git commit -m "feat: add routes, constants, domain types and logger"
```

---

# Wave 3 — Auth bootstrap & storage state

**Goal:** every test starts logged in, without a manual registration step and without a UI login per
test.

**Why:** logging in through the UI in every test costs minutes and creates one more flaky step. A
dedicated account plus a saved `storageState` is the standard solution. This is also where the
API-first idea starts: the globalSetup talks HTTP, not the browser.

## Concepts you need

- **`globalSetup`** runs once before the whole run, in the runner process. It can write files and set
  `process.env`; workers inherit that.
- **`storageState`** is a JSON snapshot of cookies and `localStorage`. Reusing it means the browser
  starts already authenticated.
- **Idempotent bootstrap**: registering an existing user returns 422. We interpret that as "already
  exists" and log in instead. Running the suite twice must work.
- **The API is the source of truth for tokens.** The UI stores `jwtToken` in `localStorage`; the API
  returns the same token in the login response.

## Steps

### 3.1 Extend `src/utils/env.ts`

Replace the schema block with:

```ts
const envSchema = z.object({
  BASE_URL: z.url().default('https://conduit.bondaracademy.com'),
  API_URL: z.url().default('https://conduit-api.bondaracademy.com/api/'),
  E2E_USERNAME: z.string().min(3),
  E2E_EMAIL: z.email(),
  E2E_PASSWORD: z.string().min(8),
});
```

> On zod 3 use `z.string().email()`.

### 3.2 Append credentials to `.env.example` and `.env.local`

```dotenv
E2E_USERNAME=pw_framework_user
E2E_EMAIL=pw.framework.user@example.com
E2E_PASSWORD=Playwright!123
```

Pick values that are unlikely to collide with another student on the shared demo. Keep the password
at least 8 characters. You do **not** register manually — the globalSetup does it.

### 3.3 `scripts/auth.setup.ts`

```ts
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { request } from '@playwright/test';
import { env } from '../src/utils/env';
import { AuthFile, StorageKeys } from '../src/utils/constants';
import { logger } from '../src/utils/logger';

interface LoginResponse {
  user: { token: string };
}

async function loginOrRegister(): Promise<string> {
  const context = await request.newContext({ baseURL: env.API_URL });

  try {
    const register = await context.post('users', {
      data: {
        user: {
          username: env.E2E_USERNAME,
          email: env.E2E_EMAIL,
          password: env.E2E_PASSWORD,
        },
      },
    });

    if (register.ok()) {
      const body = (await register.json()) as LoginResponse;
      logger.info('Test account registered');
      return body.user.token;
    }

    if (register.status() !== 422) {
      throw new Error(`Registration failed: ${register.status()} ${await register.text()}`);
    }

    const login = await context.post('users/login', {
      data: { user: { email: env.E2E_EMAIL, password: env.E2E_PASSWORD } },
    });

    if (!login.ok()) {
      throw new Error(`Login failed: ${login.status()} ${await login.text()}`);
    }

    const body = (await login.json()) as LoginResponse;
    logger.info('Test account logged in');
    return body.user.token;
  } finally {
    await context.dispose();
  }
}

export default async function globalSetup(): Promise<void> {
  const token = await loginOrRegister();
  const origin = new URL(env.BASE_URL).origin;

  await mkdir(path.dirname(AuthFile), { recursive: true });
  await writeFile(
    AuthFile,
    JSON.stringify(
      {
        cookies: [],
        origins: [
          {
            origin,
            localStorage: [{ name: StorageKeys.token, value: token }],
          },
        ],
      },
      null,
      2,
    ),
  );

  logger.info(`Storage state written to ${AuthFile}`);
}
```

> `API_URL` ends with `/api/` and the paths are `'users'` / `'users/login'` — deliberately without a
> leading slash. `context.post('/users')` would resolve to `https://host/users` and return
> `404 Cannot POST /users`. That is the single most common bug in this wave.

### 3.4 Update `playwright.config.ts`

Add `globalSetup` and `storageState`:

```ts
  globalSetup: './scripts/auth.setup.ts',
```

and in the `ui` project:

```ts
      use: { ...devices['Desktop Chrome'], storageState: AuthFile },
```

That needs one import at the top of `playwright.config.ts`:

```ts
import { AuthFile } from './src/utils/constants';
```

Use the constant, not the string `'playwright.auth/user.json'`. The path is already defined in
`src/utils/constants.ts`; duplicating it means one of the two will drift sooner or later.

The `api` project stays untouched — API tests log in through the fixture in wave 5.

> A "setup project" (`test()` inside the setup file + `dependencies: ['setup']`) is an equally valid
> alternative to `globalSetup`. Pick one, not both. The outcome must be the same file on disk.

### 3.5 `tests/e2e/settings.spec.ts` (first test, extended later)

```ts
import { test, expect } from '@playwright/test';

test.describe('Settings', () => {
  test('authenticated user can open settings @smoke', async ({ page }) => {
    await page.goto('/settings');

    await expect(page.getByRole('heading', { name: 'Your Settings' })).toBeVisible();
  });
});
```

## Verify

```powershell
pnpm exec playwright test tests/e2e/settings.spec.ts
```

Expected: `1 passed`. Then confirm `playwright.auth/user.json` exists and contains `jwtToken` — and
confirm `git status` does **not** show it.

Run the same command a second time. It must still pass (idempotent bootstrap).

## Self-check

1. Why can `globalSetup` not use the `page` fixture?
2. What exactly does `storageState` restore, and what does it not restore?
3. Why is 422 treated as success in the bootstrap?

<details><summary>Answers</summary>

1. Fixtures only exist inside a test; `globalSetup` runs before workers exist and uses raw `request` contexts.
2. Cookies, `localStorage` and `sessionStorage` per origin — not the page, not in-memory app state. The app re-reads `jwtToken` on load.
3. It means "user already exists", which is the desired end state. We then log in with the same credentials.

</details>

## Commit

```powershell
git add .
git commit -m "feat: bootstrap test account and reuse storage state"
```

---

# Wave 4 — Page objects & components

**Goal:** specs stop touching raw selectors; each screen has one class.

**Why:** page objects are not about hiding one line behind another. They are about giving each screen
a vocabulary (`settingsPage.updateBio(...)`) and one place where a selector changes when the app
changes.

## Concepts you need

- **Page object** = a class that wraps one screen and exposes locators + actions.
- **Component object** = the same idea for a fragment that appears on many screens (the header).
- **Locator rules:** role/name first, then placeholder/label, then CSS. Never XPath. Never
  `nth-child` chains.
- **`BasePage`** holds the constructor and navigation once. Keep it tiny — a base class that tries to
  do everything becomes the place where all knowledge rots.
- **Fixtures** create page objects for you. A test asks for `settingsPage` and gets a ready instance
  bound to that test's `page`.

## Steps

### 4.1 `src/pages/BasePage.ts`

```ts
import { expect, type Page } from '@playwright/test';

export abstract class BasePage {
  constructor(protected readonly page: Page) {}

  async goto(path: string): Promise<void> {
    await this.page.goto(path);
  }

  async expectPath(pattern: RegExp): Promise<void> {
    await expect(this.page).toHaveURL(pattern);
  }
}
```

### 4.2 `src/pages/LoginPage.ts`

```ts
import { BasePage } from './BasePage';
import { Routes } from '@/utils/routes';

export class LoginPage extends BasePage {
  readonly emailInput = this.page.getByPlaceholder('Email');
  readonly passwordInput = this.page.getByPlaceholder('Password');
  readonly signInButton = this.page.getByRole('button', { name: 'Sign in' });

  async open(): Promise<void> {
    await this.goto(Routes.login);
  }

  async signIn(email: string, password: string): Promise<void> {
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signInButton.click();
  }
}
```

### 4.3 `src/pages/RegisterPage.ts`

```ts
import { BasePage } from './BasePage';
import { Routes } from '@/utils/routes';

export class RegisterPage extends BasePage {
  readonly usernameInput = this.page.getByPlaceholder('Username');
  readonly emailInput = this.page.getByPlaceholder('Email');
  readonly passwordInput = this.page.getByPlaceholder('Password');
  readonly signUpButton = this.page.getByRole('button', { name: 'Sign up' });

  async open(): Promise<void> {
    await this.goto(Routes.register);
  }

  async signUp(username: string, email: string, password: string): Promise<void> {
    await this.usernameInput.fill(username);
    await this.emailInput.fill(email);
    await this.passwordInput.fill(password);
    await this.signUpButton.click();
  }
}
```

### 4.4 `src/components/HeaderComponent.ts`

```ts
import { type Page } from '@playwright/test';

export class HeaderComponent {
  constructor(private readonly page: Page) {}

  readonly homeLink = this.page.getByRole('link', { name: 'Home' });
  readonly signInLink = this.page.getByRole('link', { name: 'Sign in' });
  readonly signUpLink = this.page.getByRole('link', { name: 'Sign up' });
  readonly newArticleLink = this.page.getByRole('link', { name: 'New Article' });
  readonly settingsLink = this.page.getByRole('link', { name: 'Settings' });

  usernameLink(username: string) {
    return this.page.getByRole('link', { name: username });
  }
}
```

### 4.5 `src/pages/HomePage.ts`

```ts
import { BasePage } from './BasePage';
import { Routes } from '@/utils/routes';

export class HomePage extends BasePage {
  readonly bannerHeading = this.page.getByRole('heading', { level: 1, name: 'conduit.com' });
  readonly globalFeedTab = this.page.getByText('Global Feed');
  readonly articleCards = this.page.locator('.article-preview');

  async open(): Promise<void> {
    await this.goto(Routes.home);
  }
}
```

### 4.6 `src/pages/EditorPage.ts`

```ts
import { BasePage } from './BasePage';
import { Routes } from '@/utils/routes';
import { type ArticleInput } from '@/utils/types';

export class EditorPage extends BasePage {
  readonly titleInput = this.page.getByPlaceholder('Article Title');
  readonly descriptionInput = this.page.getByPlaceholder("What's this article about?");
  readonly bodyInput = this.page.getByPlaceholder('Write your article (in markdown)');
  readonly tagsInput = this.page.getByPlaceholder('Enter tags');
  readonly publishButton = this.page.getByRole('button', { name: 'Publish Article' });

  async open(): Promise<void> {
    await this.goto(Routes.editor);
  }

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
```

### 4.7 `src/pages/ArticlePage.ts`

```ts
import { BasePage } from './BasePage';
import { Routes } from '@/utils/routes';

export class ArticlePage extends BasePage {
  readonly title = this.page.getByRole('heading', { level: 1 });
  readonly editLink = this.page.getByRole('link', { name: 'Edit Article' });
  readonly deleteButton = this.page.getByRole('button', { name: 'Delete Article' });
  readonly commentInput = this.page.getByPlaceholder('Write a comment...');
  readonly postCommentButton = this.page.getByRole('button', { name: 'Post Comment' });

  async open(slug: string): Promise<void> {
    await this.goto(Routes.article(slug));
  }

  async addComment(text: string): Promise<void> {
    await this.commentInput.fill(text);
    await this.postCommentButton.click();
  }
}
```

The comment list locator is intentionally missing — see the exercise.

### 4.8 `src/pages/SettingsPage.ts`

```ts
import { BasePage } from './BasePage';
import { Routes } from '@/utils/routes';

export class SettingsPage extends BasePage {
  readonly heading = this.page.getByRole('heading', { name: 'Your Settings' });
  readonly bioInput = this.page.getByPlaceholder('Short bio about you');
  readonly saveButton = this.page.getByRole('button', { name: 'Update Settings' });
  readonly logoutButton = this.page.getByRole('button', { name: /logout/i });

  async open(): Promise<void> {
    await this.goto(Routes.settings);
  }

  async updateBio(bio: string): Promise<void> {
    await this.bioInput.fill(bio);
    await this.saveButton.click();
  }

  async logout(): Promise<void> {
    await this.logoutButton.click();
  }
}
```

### 4.9 `src/pages/ProfilePage.ts`

```ts
import { BasePage } from './BasePage';

export class ProfilePage extends BasePage {
  readonly usernameHeading = this.page.getByRole('heading', { level: 4 });
  readonly bio = this.page.locator('.user-info p');
}
```

> `.user-info p` is the only locator in this plan I could not read from the bundle with certainty. If
> the bio assertion in wave 6 fails on this locator, inspect the profile sidebar in DevTools and fix
> the class — do not weaken the assertion.

### 4.10 `src/fixtures/test-fixtures.ts`

```ts
import { test as base } from '@playwright/test';
import { HeaderComponent } from '@/components/HeaderComponent';
import { ArticlePage } from '@/pages/ArticlePage';
import { EditorPage } from '@/pages/EditorPage';
import { HomePage } from '@/pages/HomePage';
import { LoginPage } from '@/pages/LoginPage';
import { ProfilePage } from '@/pages/ProfilePage';
import { RegisterPage } from '@/pages/RegisterPage';
import { SettingsPage } from '@/pages/SettingsPage';

interface PageFixtures {
  header: HeaderComponent;
  homePage: HomePage;
  loginPage: LoginPage;
  registerPage: RegisterPage;
  editorPage: EditorPage;
  articlePage: ArticlePage;
  settingsPage: SettingsPage;
  profilePage: ProfilePage;
}

export const test = base.extend<PageFixtures>({
  header: async ({ page }, use) => {
    await use(new HeaderComponent(page));
  },
  homePage: async ({ page }, use) => {
    await use(new HomePage(page));
  },
  loginPage: async ({ page }, use) => {
    await use(new LoginPage(page));
  },
  registerPage: async ({ page }, use) => {
    await use(new RegisterPage(page));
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
});

export { expect } from '@playwright/test';
```

### 4.11 Rewrite `tests/e2e/home.spec.ts` with fixtures

```ts
import { test, expect } from '@/fixtures/test-fixtures';

test('home page shows the conduit.com banner', async ({ homePage }) => {
  await homePage.open();

  await expect(homePage.bannerHeading).toBeVisible();
  await expect(homePage.articleCards.first()).toBeVisible();
});
```

### 4.12 Rewrite `tests/e2e/settings.spec.ts` with fixtures

```ts
import { test, expect } from '@/fixtures/test-fixtures';

test.describe('Settings', () => {
  test('authenticated user can open settings @smoke', async ({ settingsPage }) => {
    await settingsPage.open();

    await expect(settingsPage.heading).toBeVisible();
  });
});
```

## Verify

```powershell
pnpm run typecheck
pnpm exec playwright test tests/e2e
```

Expected: `2 passed`.

## Exercise

Add the missing locator to `ArticlePage` so a test can assert comment texts:

```ts
  readonly commentBodies = /* your locator */;
```

Hints: comments render inside cards below the article body; the article body is not in a card. Try
`pnpm exec playwright codegen https://conduit.bondaracademy.com/article/<some-slug>` and use "Pick locator"
on a comment. Check with `commentBodies.count()` that you get exactly the number of comments, not
`+1`. You will need this in wave 6.

## Self-check

1. Why is `BasePage` abstract?
2. Where does `this.page` come from in `LoginPage`?
3. Why does the header deserve a component object rather than its locators living in each page?

<details><summary>Answers</summary>

1. It has no screen of its own; instantiating it directly is always a mistake.
2. From the base constructor, which the derived class inherits; the fixture passes the test's `page`.
3. The header appears on every screen and changes with auth state; one definition keeps that knowledge in one place.

</details>

## Commit

```powershell
git add .
git commit -m "feat: add page objects, header component and test fixtures"
```

---

# Wave 5 — API layer & test data

**Goal:** typed API clients with schema validation, plus faker-based data builders.

**Why:** API calls power globalSetup and cleanup, and they are also tests in their own right. Validating
responses with zod means a silent backend change fails loudly at the point of contact instead of
producing a confusing UI failure later.

## Concepts you need

- **`APIRequestContext`** is Playwright's HTTP client. It ignores CORS, unlike the browser.
- **Paths here have no leading slash.** `API_URL` ends with `/api/`, and a leading `/` would resolve
  against the host root instead — `'/articles'` becomes `https://host/articles`, not `.../api/articles`.
- **zod schemas** describe the response shape. `schema.parse()` throws on mismatch — that is a test
  failure with a useful message.
- **Worker-scoped fixture** (`{ scope: 'worker' }`) runs once per worker, not per test. Perfect for a
  token.
- **Factories** produce unique data per call. Shared demo DB + static data = collisions.

## Steps

### 5.1 `src/api/http-client.ts`

```ts
import { type APIRequestContext, type APIResponse } from '@playwright/test';
import { type ZodType } from 'zod';

export class HttpClient {
  constructor(private readonly context: APIRequestContext) {}

  async get<T>(path: string, schema: ZodType<T>): Promise<T> {
    const response = await this.context.get(path);
    return this.parse('GET', path, response, schema);
  }

  async post<T>(path: string, data: unknown, schema: ZodType<T>): Promise<T> {
    const response = await this.context.post(path, { data });
    return this.parse('POST', path, response, schema);
  }

  async put<T>(path: string, data: unknown, schema: ZodType<T>): Promise<T> {
    const response = await this.context.put(path, { data });
    return this.parse('PUT', path, response, schema);
  }

  async delete(path: string): Promise<void> {
    const response = await this.context.delete(path);
    if (!response.ok()) {
      throw new Error(`DELETE ${path} failed with ${response.status()}: ${await response.text()}`);
    }
  }

  private async parse<T>(
    method: string,
    path: string,
    response: APIResponse,
    schema: ZodType<T>,
  ): Promise<T> {
    const text = await response.text();

    if (!response.ok()) {
      throw new Error(`${method} ${path} failed with ${response.status()}: ${text}`);
    }

    return schema.parse(JSON.parse(text));
  }
}
```

### 5.2 `src/api/schemas.ts`

```ts
import { z } from 'zod';

export const profileSchema = z.object({
  username: z.string(),
  bio: z.string().nullable(),
  image: z.string().nullable(),
  following: z.boolean(),
});

export const userSchema = z.object({
  email: z.email(),
  username: z.string(),
  bio: z.string().nullable(),
  image: z.string().nullable(),
  token: z.string(),
});

export const articleSchema = z.object({
  slug: z.string(),
  title: z.string(),
  description: z.string(),
  body: z.string(),
  tagList: z.array(z.string()),
  createdAt: z.string(),
  updatedAt: z.string(),
  favorited: z.boolean(),
  favoritesCount: z.number(),
  author: profileSchema,
});

export const commentSchema = z.object({
  id: z.number(),
  body: z.string(),
  createdAt: z.string(),
  author: profileSchema,
});

export const userResponseSchema = z.object({ user: userSchema });
export const articleResponseSchema = z.object({ article: articleSchema });
export const articlesResponseSchema = z.object({
  articles: z.array(articleSchema),
  articlesCount: z.number(),
});
export const commentResponseSchema = z.object({ comment: commentSchema });
export const commentsResponseSchema = z.object({ comments: z.array(commentSchema) });
export const tagsResponseSchema = z.object({ tags: z.array(z.string()) });
```

> On zod 3 replace `z.email()` with `z.string().email()`.

### 5.3 `src/api/auth.api.ts`

```ts
import { HttpClient } from './http-client';
import { userResponseSchema } from './schemas';
import { type User } from '@/utils/types';

interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

export class AuthApi {
  constructor(private readonly http: HttpClient) {}

  async register(input: RegisterInput): Promise<User> {
    const body = await this.http.post('users', { user: input }, userResponseSchema);
    return body.user;
  }

  async login(email: string, password: string): Promise<User> {
    const body = await this.http.post(
      'users/login',
      { user: { email, password } },
      userResponseSchema,
    );
    return body.user;
  }

  async currentUser(): Promise<User> {
    const body = await this.http.get('user', userResponseSchema);
    return body.user;
  }
}
```

### 5.4 `src/api/articles.api.ts`

```ts
import { HttpClient } from './http-client';
import {
  articleResponseSchema,
  articlesResponseSchema,
  commentResponseSchema,
  commentsResponseSchema,
  tagsResponseSchema,
} from './schemas';
import { type Article, type ArticleInput, type Comment } from '@/utils/types';

export class ArticlesApi {
  constructor(private readonly http: HttpClient) {}

  async create(input: ArticleInput): Promise<Article> {
    const body = await this.http.post('articles', { article: input }, articleResponseSchema);
    return body.article;
  }

  async get(slug: string): Promise<Article> {
    const body = await this.http.get(`articles/${slug}`, articleResponseSchema);
    return body.article;
  }

  async list(limit = 10): Promise<{ articles: Article[]; count: number }> {
    const body = await this.http.get(`articles?limit=${limit}`, articlesResponseSchema);
    return { articles: body.articles, count: body.articlesCount };
  }

  async update(slug: string, input: Partial<ArticleInput>): Promise<Article> {
    const body = await this.http.put(`articles/${slug}`, { article: input }, articleResponseSchema);
    return body.article;
  }

  async remove(slug: string): Promise<void> {
    await this.http.delete(`articles/${slug}`);
  }

  async addComment(slug: string, text: string): Promise<Comment> {
    const body = await this.http.post(
      `articles/${slug}/comments`,
      { comment: { body: text } },
      commentResponseSchema,
    );
    return body.comment;
  }

  async comments(slug: string): Promise<Comment[]> {
    const body = await this.http.get(`articles/${slug}/comments`, commentsResponseSchema);
    return body.comments;
  }

  async tags(): Promise<string[]> {
    const body = await this.http.get('tags', tagsResponseSchema);
    return body.tags;
  }
}
```

### 5.5 `src/data/factories.ts`

```ts
import { randomUUID } from 'node:crypto';
import { faker } from '@faker-js/faker';
import { type ArticleInput } from '@/utils/types';

export function buildArticle(overrides: Partial<ArticleInput> = {}): ArticleInput {
  return {
    title: `pw-${faker.lorem.words(4)}-${randomUUID().slice(0, 8)}`,
    description: faker.lorem.sentence(),
    body: faker.lorem.paragraphs(2),
    tagList: [faker.lorem.word()],
    ...overrides,
  };
}

export function buildUser(
  overrides: Partial<{ username: string; email: string; password: string }> = {},
) {
  const id = randomUUID().slice(0, 8);

  return {
    username: `pw_${id}`,
    email: `pw_${id}@example.com`,
    password: 'Playwright!123',
    ...overrides,
  };
}
```

### 5.6 Extend `src/fixtures/test-fixtures.ts`

Add imports:

```ts
import { ArticlesApi } from '@/api/articles.api';
import { AuthApi } from '@/api/auth.api';
import { HttpClient } from '@/api/http-client';
import { env } from '@/utils/env';
```

Add the interface:

```ts
interface ApiFixtures {
  api: { auth: AuthApi; articles: ArticlesApi };
}

interface WorkerFixtures {
  token: string;
}
```

Change the `export const test` line to:

```ts
export const test = base.extend<PageFixtures & ApiFixtures, WorkerFixtures>({
```

Add these two fixtures before the closing `});`:

```ts
  token: [
    async ({ playwright }, use) => {
      const context = await playwright.request.newContext({ baseURL: env.API_URL });

      try {
        const response = await context.post('users/login', {
          data: { user: { email: env.E2E_EMAIL, password: env.E2E_PASSWORD } },
        });

        if (!response.ok()) {
          throw new Error(`API login failed: ${response.status()} ${await response.text()}`);
        }

        const body = (await response.json()) as { user: { token: string } };
        await use(body.user.token);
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
```

### 5.7 `tests/api/health.api.spec.ts`

```ts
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
```

## Verify

```powershell
pnpm run typecheck
pnpm run test:api
```

Expected: `2 passed`.

## Self-check

1. Why is `token` worker-scoped and `api` not?
2. What does `schema.parse` do when the backend adds a field? When it removes one?
3. Why do factories add a UUID to titles?

<details><summary>Answers</summary>

1. Logging in once per worker is enough; `api` holds a request context that should be disposed per test. Worker scope saves logins, test scope keeps isolation.
2. Adding a field is fine (zod objects ignore unknown keys by default). Removing or changing a required field throws at parse time, naming the path.
3. Titles are the unique key on a shared DB; duplicates break lookups and pollute the global feed.

</details>

## Commit

```powershell
git add .
git commit -m "feat: add typed api clients, zod schemas and data factories"
```

---

# Wave 6 — UI specs

**Goal:** three meaningful, independent, self-cleaning UI specs.

**Why:** this is where the framework earns its keep. Every test creates its own data, asserts on that
data, and cleans up — even when it fails halfway.

## Concepts you need

- **`test.use({ storageState: ... })`** overrides the project default for one file. We use it to test
  anonymous and logged-out flows.
- **Cleanup fixture**: a fixture whose `use()` runs the test and then deletes tracked data. It runs
  even when the test throws — that is the point.
- **Never assert on global lists.** The demo DB is shared; another student's article can appear at any
  time. Assert only on what you created.
- **Change and revert**: when a test edits shared account state (bio), restore it in `finally`.

## Steps

### 6.1 Add the cleanup fixture

Add to `ApiFixtures` in `src/fixtures/test-fixtures.ts`:

```ts
  cleanup: { track: (slug: string) => void };
```

Add this fixture before the closing `});`:

```ts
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
```

### 6.2 `tests/e2e/auth.spec.ts`

```ts
import { test, expect } from '@/fixtures/test-fixtures';
import { env } from '@/utils/env';

test.use({ storageState: { cookies: [], origins: [] } });

test.describe('Authentication @smoke', () => {
  test('anonymous visitor sees sign in and sign up', async ({ page, header }) => {
    await page.goto('/');

    await expect(header.signInLink).toBeVisible();
    await expect(header.signUpLink).toBeVisible();
    await expect(header.newArticleLink).toBeHidden();
  });

  test('user can sign in with valid credentials', async ({ page, loginPage, header }) => {
    await loginPage.open();
    await loginPage.signIn(env.E2E_EMAIL, env.E2E_PASSWORD);

    await expect(page).toHaveURL('/');
    await expect(header.newArticleLink).toBeVisible();
  });

  test('invalid password shows an error and keeps the user logged out', async ({
    page,
    loginPage,
    header,
  }) => {
    await loginPage.open();
    await loginPage.signIn(env.E2E_EMAIL, 'definitely-not-the-password');

    await expect(header.signInLink).toBeVisible();
    await expect(page.getByText(/email or password is invalid/i)).toBeVisible();
  });
});
```

> If the error text assertion fails, read the actual error text in the UI and adjust. Do not delete
> the assertion.

### 6.3 Add a logout test to `tests/e2e/settings.spec.ts`

```ts
test('user can log out @smoke', async ({ page, settingsPage, header }) => {
  await settingsPage.open();
  await settingsPage.logout();

  await expect(page).toHaveURL('/');
  await expect(header.signInLink).toBeVisible();
});
```

### 6.4 Add the bio round-trip to `tests/e2e/settings.spec.ts`

```ts
test('user can update the bio and see it on the profile', async ({
  api,
  settingsPage,
  profilePage,
}) => {
  const current = await api.auth.currentUser();
  const originalBio = current.bio ?? '';
  const newBio = `Framework bio ${Date.now()}`;

  try {
    await settingsPage.open();
    await settingsPage.updateBio(newBio);

    await expect(profilePage.bio).toHaveText(newBio);
  } finally {
    await settingsPage.open();
    await settingsPage.updateBio(originalBio);
  }
});
```

### 6.5 `tests/e2e/article-lifecycle.spec.ts`

```ts
import { test, expect } from '@/fixtures/test-fixtures';
import { buildArticle } from '@/data/factories';

test.describe('Article lifecycle @smoke', () => {
  test('author can create, edit, comment on and delete an article', async ({
    page,
    header,
    editorPage,
    articlePage,
    cleanup,
  }) => {
    const article = buildArticle();
    const comment = `Nice write-up ${Date.now()}`;

    await page.goto('/');
    await header.newArticleLink.click();

    await editorPage.publish(article);
    await expect(page).toHaveURL(/\/article\/.+/);

    const slug = new URL(page.url()).pathname.split('/').pop() ?? '';
    cleanup.track(slug);

    await expect(articlePage.title).toHaveText(article.title);

    await articlePage.editLink.click();
    await editorPage.bodyInput.fill('Updated body after review');
    await editorPage.publishButton.click();
    await expect(articlePage.title).toHaveText(article.title);

    await articlePage.addComment(comment);
    await expect(articlePage.commentBodies.last()).toHaveText(comment);

    await articlePage.deleteButton.click();
    await expect(page).toHaveURL('/');
  });
});
```

`commentBodies` is the locator you added in the wave 4 exercise.

## Verify

```powershell
pnpm run typecheck
pnpm run test:smoke
```

Expected: every `@smoke` test passes — the tagged tests from all three UI spec files plus the API
health spec. Then:

```powershell
pnpm test
```

Expected: everything green, in parallel.

Run `pnpm test` twice in a row. If the second run fails, your cleanup or data generation is wrong.

## Self-check

1. Why does the cleanup fixture survive a failing test body?
2. Why can `await expect(articlePage.commentBodies.last())` be flaky if you assert too early?
3. Why is the bio restored in `finally` rather than at the end of the test?

<details><summary>Answers</summary>

1. Fixture teardown code after `use()` runs during teardown, which Playwright executes even when the test fails.
2. The comment is posted asynchronously; the list may not have re-rendered yet. `expect(locator)` auto-retries, so use web-first assertions instead of immediate reads.
3. If an assertion throws before the restore line, the account stays dirty for every following run.

</details>

## Commit

```powershell
git add .
git commit -m "feat: add ui specs for auth, settings and article lifecycle"
```

---

# Wave 7 — API specs

**Goal:** API coverage for the article and auth endpoints, including negative cases.

**Why:** API tests are fast, stable, and they document the contract. They also catch backend changes
before the UI specs turn them into confusing timeouts.

## Concepts you need

- **Status-code assertions** belong in API specs, not UI specs.
- **The 401 test needs an anonymous context.** Our `api` fixture is authenticated by design, so create
  a raw context for the negative case.
- **Registering a throwaway user** is the only way to test registration. Keep it to one test and use
  a faker-generated identity.

## Steps

### 7.1 `tests/api/articles.api.spec.ts`

```ts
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

    await api.articles.remove(created.slug);

    const error = await api.articles.get(created.slug).then(
      () => null,
      (cause: Error) => cause,
    );
    expect(error?.message).toContain('404');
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
```

### 7.2 `tests/api/auth.api.spec.ts`

```ts
import { test, expect } from '@/fixtures/test-fixtures';
import { buildUser } from '@/data/factories';
import { env } from '@/utils/env';

test.describe('Auth API', () => {
  test('registers a user and logs in', async ({ api }) => {
    const user = buildUser();

    const registered = await api.auth.register(user);
    expect(registered.token).toBeTruthy();

    const loggedIn = await api.auth.login(user.email, user.password);
    expect(loggedIn.username).toBe(user.username);
  });

  test('rejects invalid credentials with 403', async ({ playwright }) => {
    const anonymous = await playwright.request.newContext({ baseURL: env.API_URL });

    try {
      const response = await anonymous.post('users/login', {
        data: { user: { email: 'nobody@example.com', password: 'wrong-password' } },
      });

      expect(response.status()).toBe(403);
    } finally {
      await anonymous.dispose();
    }
  });
});
```

## Verify

```powershell
pnpm run test:api
```

Expected: `7 passed` (2 health, 3 articles, 2 auth). Then `pnpm test` — everything green.

## Self-check

1. Why does the 401 test not use the `api` fixture?
2. Why does the article test delete the article and _then_ expect a 404?
3. What is the cost of the registration test, and how do you keep it small?

<details><summary>Answers</summary>

1. The fixture sends `Authorization`; without a token you cannot test the unauthenticated path.
2. It verifies the delete actually happened, not just that the call returned 200.
3. It creates a real user on a shared DB. One test, faker data, no follow-up state.

</details>

## Commit

```powershell
git add .
git commit -m "feat: add api specs for articles, comments and auth"
```

---

# Wave 8 — CI & reporting

**Goal:** tests run automatically: smoke on every PR, everything nightly, artifacts on failure.

**Why:** a test suite nobody runs is documentation. Nightly runs matter because Conduit is a foreign,
public demo — it will change, and you want to know on a schedule, not in someone's PR.

## Concepts you need

- **Sharding** splits test files across runners with `--shard=1/2`. Each shard runs a subset.
- **`if: always()`** uploads artifacts even when tests fail — that is exactly when you need the report.
- **Secrets** are not available to PRs from forks. For this repo (your own PRs) that is fine.
- **Concurrency** cancels superseded runs on the same branch.

## Steps

### 8.1 Push the repo to GitHub

Create an empty repository, then:

```powershell
git remote add origin <your-repo-url>
git push -u origin main
```

### 8.2 Add repository secrets

Settings → Secrets and variables → Actions → New repository secret:

- `E2E_USERNAME`
- `E2E_EMAIL`
- `E2E_PASSWORD`

Use the same values as `.env.local`.

### 8.3 `.github/workflows/playwright.yml`

```yaml
name: Playwright

on:
  pull_request:
  schedule:
    - cron: '0 3 * * *'
  workflow_dispatch:

concurrency:
  group: ${{ github.workflow }}-${{ github.ref }}
  cancel-in-progress: true

jobs:
  test:
    name: shard ${{ matrix.shard }}/2
    runs-on: ubuntu-latest
    timeout-minutes: 30
    strategy:
      fail-fast: false
      matrix:
        shard: [1, 2]
    env:
      CI: true
      E2E_USERNAME: ${{ secrets.E2E_USERNAME }}
      E2E_EMAIL: ${{ secrets.E2E_EMAIL }}
      E2E_PASSWORD: ${{ secrets.E2E_PASSWORD }}
    steps:
      - uses: actions/checkout@v4

      - uses: pnpm/action-globalSetup@v4
        with:
          version: 12

      - uses: actions/globalSetup-node@v4
        with:
          node-version: 24
          cache: pnpm

      - run: pnpm install --frozen-lockfile

      - run: pnpm exec playwright install --with-deps chromium

      - name: Smoke tests (pull requests)
        if: github.event_name == 'pull_request'
        run: pnpm exec playwright test --grep @smoke --shard=${{ matrix.shard }}/2

      - name: Full suite (nightly and manual)
        if: github.event_name != 'pull_request'
        run: pnpm exec playwright test --shard=${{ matrix.shard }}/2

      - name: Upload report
        if: always()
        uses: actions/upload-artifact@v4
        with:
          name: playwright-report-${{ matrix.shard }}
          path: |
            playwright-report/
            test-results/
          retention-days: 7
```

> `pnpm/action-globalSetup` must come **before** `actions/globalSetup-node`; otherwise `cache: pnpm` cannot find
> the store. Pin `version:` to the major you run locally (`pnpm --version`). `--frozen-lockfile` is the
> CI form of `npm ci`: it fails when `pnpm-lock.yaml` disagrees with `package.json` — which is exactly
> what you want on a pull request.

### 8.4 Commit and push

```powershell
git add .
git commit -m "ci: add playwright workflow with smoke and nightly runs"
git push
```

## Verify

- On GitHub: the workflow starts, both shards pass.
- Locally, simulate a shard:

```powershell
pnpm exec playwright test --grep @smoke --shard=1/2
```

Expected: a subset of the suite runs and passes.

- Open the workflow run and download `playwright-report-1` — the HTML report opens locally.

## Self-check

1. What happens to the nightly run if the demo app is temporarily down?
2. Why does the workflow not run `pnpm run lint`?
3. Why upload `test-results/` in addition to `playwright-report/`?

<details><summary>Answers</summary>

1. Both shards fail and you get a red run. That is information: the environment, not your code, is broken. Check the trace before changing anything.
2. It could, but lint failures belong in a separate fast job; mixing them into a 30-minute matrix wastes time. Add a `lint` job later if you want a gate.
3. Traces, screenshots and videos are in `test-results/`; the HTML report references them and is useless without them.

</details>

## Commit

Already covered by 8.4.

---

# Wave 9 — Agents & documentation

**Goal:** project conventions written down, and a planner agent that can read them.

**Why last:** `AGENTS.md` should describe the framework you actually built, not the one you hoped for.
Agents that plan before conventions exist produce plans that ignore them.

## Concepts you need

- **`AGENTS.md`** is the project instruction file opencode (and other agents) read automatically.
  Short, specific, imperative. Not prose.
- **opencode agents** live in `.opencode/agents/<name>.md` with YAML frontmatter
  (`description`, `mode`, `permissions`, `steps`). V2 uses `permissions`, not the old `tools`.
- **Permissions are ordered rules**; the last matching rule wins. Broad deny first, narrow allow after.
- **MCP** gives the planner a browser it can drive to discover real selectors.

## Steps

### 9.1 `AGENTS.md`

```markdown
# Project conventions

Playwright + TypeScript test framework for Conduit (https://conduit.bondaracademy.com).
API: https://conduit-api.bondaracademy.com/api. Token lives in localStorage under `jwtToken`.

## Layout

- `src/pages` — one class per screen, extends `BasePage`.
- `src/components` — reusable fragments (header, cards).
- `src/api` — `HttpClient` + zod schemas + endpoint classes.
- `src/data` — faker factories. Never hardcode test data in specs.
- `src/fixtures` — custom fixtures. Specs import `test`/`expect` from here, never from `@playwright/test`.
- `tests/e2e` — UI specs. `tests/api` — API specs.

## Rules

1. Locators: role + name first, then placeholder/label, then CSS. No XPath, no `nth-child`, no
   auto-generated selectors.
2. Assertions: web-first only (`await expect(locator)...`). Never read text and compare manually.
3. Data: `buildArticle()` / `buildUser()` for every created entity. Titles include a UUID.
4. Cleanup: register every created article in the `cleanup` fixture. A test that leaves data behind
   is a bug.
5. Shared state: never assert on global feeds, counts, or "latest article". Assert only on data the
   test created.
6. Auth: UI specs start logged in via `storageState`. Use `test.use({ storageState: { cookies: [], origins: [] } })`
   for anonymous flows.
7. Tags: `@smoke` for the PR subset, nothing else unless agreed.
8. No new dependency without a stated reason.

## Commands

- `pnpm test` — full suite
- `pnpm run test:smoke` — `@smoke` only
- `pnpm run test:api` / `pnpm run test:ui`
- `pnpm run typecheck`, `pnpm run lint`, `pnpm run format`

Package manager is **pnpm only**. Never run `npm install` here; it creates a `package-lock.json` and
a second dependency tree. A new dependency needs `pnpm add`, a lockfile diff in the same commit, and
a stated reason.

## Known app quirks

- Logout is on `/settings`, not in the header. Text: "Or click here to logout."
- Login and register share a component; register adds a `Username` field.
- Deleting a comment is icon-only (no accessible name); prefer API for comment cleanup.
- Invalid credentials → 403, missing token → 401, duplicate registration → 422.
```

### 9.2 `.opencode/agents/test-planner.md`

```markdown
---
description: Plans Playwright test coverage, page objects and fixtures before any code is written
mode: all
steps: 20
permissions:
  - action: shell
    resource: '*'
    effect: deny
  - action: edit
    resource: '*'
    effect: deny
  - action: edit
    resource: 'docs/plans/**'
    effect: allow
---

You are the test planner for this Playwright framework. You do not write framework or test code.

Workflow:

1. Read `AGENTS.md` and the relevant files under `src/` before proposing anything.
2. If the feature exists in the app, inspect the real DOM with the Playwright MCP tools instead of
   guessing selectors.
3. Produce a plan file at `docs/plans/<feature-slug>.md` with exactly these sections:
   - Scope and out-of-scope
   - Test cases (Given/When/Then, one line each) and priority tags
   - Data strategy (factory fields, uniqueness, cleanup)
   - Page objects and components to add or change, with locators
   - API calls needed for globalSetup or cleanup
   - Risks and assumptions

Rules:

- Only write inside `docs/plans/`.
- Never invent selectors; mark unknown locators as `TODO: inspect`.
- Reuse existing page objects and fixtures. Flag duplication instead of creating parallel helpers.
- Keep plans under 150 lines.
```

### 9.3 `.vscode/mcp.json`

```json
{
  "servers": {
    "playwright": {
      "command": "pnpm",
      "args": ["dlx", "@playwright/mcp@latest"]
    }
  }
}
```

> On Windows, GUI clients do not always resolve `pnpm`: if the server does not start, use
> `"command": "cmd"` with `"args": ["/c", "pnpm", "dlx", "@playwright/mcp@latest"]`.

> You use opencode, which reads MCP servers from its own config. Mirror the same entry there (local
> server, command `pnpm`, args `["dlx", "@playwright/mcp@latest"]`) and check it with the MCP status
> view. The `.vscode` file stays for anyone using VS Code with Copilot.

### 9.4 `README.md`

````markdown
# Playwright Framework

End-to-end and API test framework for [Conduit](https://conduit.bondaracademy.com), built with
Playwright and TypeScript.

## Quick start

Requires Node 24 and pnpm (`npm install -g pnpm` if `pnpm --version` fails).

```bash
pnpm install
pnpm exec playwright install chromium
cp .env.example .env.local   # then fill in E2E_* values
pnpm test
```
````

## What it covers

- UI specs: authentication, settings, article lifecycle (create / edit / comment / delete)
- API specs: articles, comments, auth, health
- Auth via a bootstrapped test account and reusable `storageState`
- Typed API clients validated with zod
- GitHub Actions: smoke on PR, full suite nightly

## Scripts

| Command                                  | Purpose                   |
| ---------------------------------------- | ------------------------- |
| `pnpm test`                              | full suite                |
| `pnpm run test:smoke`                    | `@smoke` subset           |
| `pnpm run test:ui` / `pnpm run test:api` | project subsets           |
| `pnpm run typecheck`                     | `tsc --noEmit`            |
| `pnpm run lint` / `pnpm run format`      | ESLint / Prettier         |
| `pnpm run report`                        | open the last HTML report |

## Structure

See `docs/BUILD-PLAN.md` for the full build guide and `AGENTS.md` for conventions.

## Environment

| Variable                                      | Meaning                                             |
| --------------------------------------------- | --------------------------------------------------- |
| `BASE_URL`                                    | UI base URL                                         |
| `API_URL`                                     | API base URL                                        |
| `E2E_USERNAME` / `E2E_EMAIL` / `E2E_PASSWORD` | test account; registered automatically on first run |

## Agent workflow

`.opencode/agents/test-planner.md` plans test coverage before implementation. It may write only to
`docs/plans/`.

````

## Verify

```powershell
pnpm run lint
pnpm run typecheck
````

Then in opencode: the `test-planner` agent appears in the agent list, and asking it to plan a small
feature produces `docs/plans/<feature>.md` without touching `src/` or `tests/`.

## Self-check

1. Why does the planner get `edit` deny on `*` plus allow on `docs/plans/**`?
2. Why do the conventions live in `AGENTS.md` instead of the agent file?
3. What would you add to `AGENTS.md` first if a new teammate joined tomorrow?

<details><summary>Answers</summary>

1. Ordered rules, last match wins: deny everything by default, then carve out the one directory it may write.
2. Multiple agents (and humans) need the same rules; the agent file only describes the planner's job.
3. The quirks list — it is the part nobody can infer from the code.

</details>

## Commit

```powershell
git add .
git commit -m "docs: add agent conventions, planner agent and readme"
```

---

# Appendix A — Command cheat sheet

| Command                                            | What it does                |
| -------------------------------------------------- | --------------------------- |
| `pnpm exec playwright test`                        | run everything              |
| `pnpm exec playwright test tests/e2e/auth.spec.ts` | one file                    |
| `pnpm exec playwright test -g "log in"`            | tests whose title matches   |
| `pnpm exec playwright test --grep @smoke`          | tagged subset               |
| `pnpm exec playwright test --project=api`          | one project                 |
| `pnpm exec playwright test --shard=1/2`            | first half                  |
| `pnpm exec playwright test --headed`               | watch the browser           |
| `pnpm exec playwright test --debug`                | step through with Inspector |
| `pnpm exec playwright test --ui`                   | interactive UI mode         |
| `pnpm exec playwright show-report`                 | open HTML report            |
| `pnpm exec playwright show-trace <file>`           | inspect a trace             |
| `pnpm exec playwright codegen <url>`               | generate locators/code      |
| `pnpm exec playwright install chromium`            | install browser binaries    |

### Package manager

| Command                          | What it does                                                |
| -------------------------------- | ----------------------------------------------------------- |
| `pnpm install`                   | install exactly what `pnpm-lock.yaml` pins                  |
| `pnpm install --frozen-lockfile` | CI install; fails if the lockfile is stale                  |
| `pnpm add -D <pkg>`              | add a dev dependency and update the lockfile                |
| `pnpm add <pkg>`                 | add a runtime dependency                                    |
| `pnpm remove <pkg>`              | remove a dependency                                         |
| `pnpm exec <bin>`                | run a binary from `node_modules/.bin`                       |
| `pnpm dlx <pkg>`                 | run a package once, without installing it                   |
| `pnpm approve-builds`            | allowlist packages whose postinstall script you want to run |
| `pnpm list --depth 0`            | show your direct dependencies                               |
| `pnpm store prune`               | drop unreferenced packages from the global store            |

---

# Appendix B — Troubleshooting

| Symptom                                                         | Likely cause                                                  | Fix                                                                            |
| --------------------------------------------------------------- | ------------------------------------------------------------- | ------------------------------------------------------------------------------ |
| `Executable doesn't exist`                                      | browsers not installed                                        | `pnpm exec playwright install chromium`                                        |
| `pnpm: command not found`                                       | pnpm not installed                                            | `npm install -g pnpm`                                                          |
| `pnpm.ps1 cannot be loaded because running scripts is disabled` | PowerShell execution policy blocks the shim                   | `Set-ExecutionPolicy -Scope CurrentUser RemoteSigned`, or call `pnpm.cmd`      |
| `Ignored build scripts: …` after install                        | pnpm skips dependency postinstall by default                  | harmless here; `pnpm approve-builds` only if a package really needs to compile |
| `ERR_PNPM_OUTDATED_LOCKFILE` in CI                              | `package.json` changed without the lockfile                   | run `pnpm install` locally, commit `pnpm-lock.yaml`                            |
| Two lockfiles in the repo                                       | someone ran `npm install`                                     | delete `package-lock.json`, use pnpm only                                      |
| `E2E_EMAIL` validation error                                    | `.env.local` missing or incomplete                            | copy `.env.example`, fill values                                               |
| Login in `globalSetup` returns 403                              | credentials in `.env.local` do not match the existing account | use the exact values the account was created with, or delete the account       |
| Registration returns 422 but login fails                        | username exists with a different email                        | change `E2E_USERNAME`/`E2E_EMAIL` to a unique pair                             |
| Article assertions fail randomly                                | asserting on global feed / shared data                        | assert only on your own created data                                           |
| `strict mode violation` on a locator                            | locator matches several elements                              | tighten with role/name or scope to a container                                 |
| Tests pass alone, fail in parallel                              | shared account state (bio, settings)                          | revert state in `finally`, avoid mutating shared account fields                |
| Nightly red, code unchanged                                     | demo app changed or is down                                   | check a trace, then the site manually; this is expected for a foreign SUT      |
| Report artifacts missing in CI                                  | missing `if: always()`                                        | see wave 8                                                                     |

---

# Appendix C — Glossary

- **SUT** — system under test. Here: Conduit.
- **POM** — page object model; page objects + component objects.
- **storageState** — JSON snapshot of cookies and local/session storage, used to start authenticated.
- **Fixture** — a value Playwright creates before a test and disposes after; can be test- or worker-scoped.
- **Worker** — a process running test files in parallel; worker-scoped fixtures live as long as it does.
- **Shard** — a slice of the suite, run on a separate CI machine.
- **Trace** — a recorded timeline (DOM snapshots, network, console) of a test run.
- **Schema validation** — checking a response shape at runtime; zod does this and throws with a path.
- **Idempotent** — running it twice has the same effect as running it once.

---

# Appendix D — Where to read more

- Playwright: <https://playwright.dev/docs/intro>
- Fixtures: <https://playwright.dev/docs/test-fixtures>
- Auth / storageState: <https://playwright.dev/docs/auth>
- Locators: <https://playwright.dev/docs/locators>
- Test sharding: <https://playwright.dev/docs/test-sharding>
- opencode agents: <https://opencode.ai/docs/agents/>
- RealWorld API spec: <https://realworld-docs.netlify.app/specifications/backend/endpoints/>
