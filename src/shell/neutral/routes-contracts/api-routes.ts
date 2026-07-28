import type { Route } from 'next';

type ApiRoutes = {
  chat: {
    list: Route;
    byMembers: Route;
    candidates: Route;
    events: Route;
    messages: (chatId: string) => Route;
    messageEvents: (chatId: string) => Route;
  };
  post: {
    list: Route;
    image: (postId: string) => Route;
  };
  profile: {
    name: Route;
  };
};

export const apiRoutes = {
  chat: {
    list: '/api/chats',
    byMembers: '/api/chats/by-members',
    candidates: '/api/chats/candidates',
    events: '/api/chats/events',
    messages: (chatId: string) => `/api/chats/${chatId}/messages` as Route,
    messageEvents: (chatId: string) =>
      `/api/chats/${chatId}/messages/events` as Route,
  },
  post: {
    list: '/api/posts',
    image: (postId: string) => `/api/posts/${postId}/image` as Route,
  },
  profile: {
    name: '/api/profile/name',
  },
} as const satisfies ApiRoutes;
