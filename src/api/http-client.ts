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

  async delete(path: string) {
    const response = await this.context.delete(path);
    if (!response.ok()) {
      throw new Error(`DELETE ${path} failed with ${response.status()}: ${await response.text()}`);
    }
    return response;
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
