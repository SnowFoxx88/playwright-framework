import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { request, test } from '@playwright/test';
import { env } from '../src/utils/env';
import { logger } from '../src/utils/logger';

const AUTH_STATE_FILE = 'playwright.auth/user.json';
const TOKEN_STORAGE_KEY = 'jwtToken';

async function loginOrRegister(): Promise<string> {
  const context = await request.newContext({ baseURL: env.API_URL });
  try {
    const login = await context.post('users/login', {
      data: {
        user: {
          email: env.E2E_EMAIL,
          password: env.E2E_PASSWORD,
        },
      },
    });

    if (login.ok()) {
      const body = await login.json();
      logger.info('Test account logged in');
      return body.user.token;
    }

    const register = await context.post('users', {
      data: {
        user: {
          username: env.E2E_USERNAME,
          email: env.E2E_EMAIL,
          password: env.E2E_PASSWORD,
        },
      },
    });

    if (!register.ok()) {
      throw new Error(`Register failed: ${register.status()} ${await register.text()}`);
    }

    const body = await register.json();
    logger.info('Test account registered');
    return body.user.token;
  } finally {
    await context.dispose();
  }
}

test('authenticate and write storage state', async () => {
  const token = await loginOrRegister();
  const origin = new URL(env.BASE_URL).origin;

  await mkdir(path.dirname(AUTH_STATE_FILE), { recursive: true });
  await writeFile(
    AUTH_STATE_FILE,
    JSON.stringify(
      {
        cookies: [],
        origins: [
          {
            origin,
            localStorage: [{ name: TOKEN_STORAGE_KEY, value: token }],
          },
        ],
      },
      null,
      2,
    ),
  );

  logger.info(`Storage state written to ${AUTH_STATE_FILE}`);
});
