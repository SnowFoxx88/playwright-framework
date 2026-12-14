import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { request, test } from '@playwright/test';
import { env } from '@/utils/env';
import { logger } from '@/utils/logger';
import { AuthApi } from '@/api/auth.api';
import { HttpClient } from '@/api/http-client';

const AUTH_STATE_FILE = 'playwright.auth/user.json';
const TOKEN_STORAGE_KEY = 'jwtToken';

async function loginOrRegister(): Promise<string> {
  const context = await request.newContext({ baseURL: env.API_URL });
  const authApi = new AuthApi(new HttpClient(context));

  try {
    const login = await authApi.login(env.E2E_EMAIL, env.E2E_PASSWORD);
    logger.info('Test account logged in');
    return login.token;
  } catch {
    const login = await authApi.register({
      username: env.E2E_USERNAME,
      email: env.E2E_EMAIL,
      password: env.E2E_PASSWORD,
    });
    logger.info('Test account registered');
    return login.token;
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
