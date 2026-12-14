import path from 'node:path';
import dotenv from 'dotenv';
import { z } from 'zod';

dotenv.config({ path: path.resolve(process.cwd(), '.env.local') });
dotenv.config({ path: path.resolve(process.cwd(), '.env') });

const envSchema = z.object({
  BASE_URL: z.url().default('https://conduit.bondaracademy.com'),
  API_URL: z.url().default('https://conduit-api.bondaracademy.com/api/'),
  E2E_USERNAME: z.string().min(3),
  E2E_EMAIL: z.email(),
  E2E_PASSWORD: z.string().min(8),
});

const parsed = envSchema.safeParse(process.env);

if (!parsed.success) {
  console.error(parsed.error.toString());
  throw new Error('Invalid environment variables. Check your .env.local file.');
}

export const env = parsed.data;
