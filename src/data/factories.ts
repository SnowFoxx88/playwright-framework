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
