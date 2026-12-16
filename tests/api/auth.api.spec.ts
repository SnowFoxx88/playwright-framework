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
