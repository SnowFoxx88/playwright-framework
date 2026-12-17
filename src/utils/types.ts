export type User = {
  email: string;
  username: string;
  bio: string | null;
  image: string | null;
  token: string;
};

export type Profile = {
  username: string;
  bio: string | null;
  image: string | null;
  following: boolean;
};

export type ArticleInput = {
  title: string;
  description: string;
  body: string;
  tagList: string[];
};

export type Article = ArticleInput & {
  slug: string;
  createdAt: string;
  updatedAt: string;
  favorited: boolean;
  favoritesCount: number;
  author: Profile;
};

export type Comment = {
  id: number;
  body: string;
  createdAt: string;
  author: Profile;
};

export type RegisterInput = {
  username: string;
  email: string;
  password: string;
};
