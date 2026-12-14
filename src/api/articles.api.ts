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
