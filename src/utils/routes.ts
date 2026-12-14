export const Routes = {
  home: '/',
  login: '/login',
  register: '/register',
  settings: '/settings',
  editor: '/editor',
  article: (slug: string) => `/article/${slug}`,
  profile: (username: string) => `/profile/${username}`,
} as const;
