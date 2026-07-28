import type { Route } from 'next';

type UiRoutes = {
  home: Route;
  auth: {
    signIn: Route;
    signUp: Route;
    confirmEmail: Route;
  };
  chat: {
    workspace: Route;
    byId: (chatId: string) => Route;
  };
  post: {
    byId: (postId: string) => Route;
  };
  profile: {
    onboarding: Route;
  };
};

export const uiRoutes = {
  home: '/',
  auth: {
    signIn: '/auth/sign-in',
    signUp: '/auth/sign-up',
    confirmEmail: '/auth/confirm-email',
  },
  chat: {
    workspace: '/chats',
    byId: (chatId: string) => `/chats/${chatId}` as Route,
  },
  post: {
    byId: (postId: string) => `/posts/${postId}` as Route,
  },
  profile: {
    onboarding: '/profile/onboarding',
  },
} as const satisfies UiRoutes;
