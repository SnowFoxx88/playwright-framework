import { HttpClient } from './http-client';
import { userResponseSchema } from './schemas';
import { type RegisterInput } from '@/utils/types';

export class AuthApi {
  constructor(private readonly http: HttpClient) {}

  async register(input: RegisterInput) {
    const body = await this.http.post('users', { user: input }, userResponseSchema);
    return body.user;
  }

  async login(email: string, password: string) {
    const body = await this.http.post(
      'users/login',
      { user: { email, password } },
      userResponseSchema,
    );
    return body.user;
  }

  async currentUser() {
    const body = await this.http.get('user', userResponseSchema);
    return body.user;
  }
}
