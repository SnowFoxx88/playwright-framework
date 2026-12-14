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
