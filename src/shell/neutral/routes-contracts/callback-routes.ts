import type { Route } from 'next';

type CallbackRoutes = {
  auth: {
    callback: Route;
  };
};

export const callbackRoutes = {
  auth: {
    callback: '/auth/callback',
  },
} as const satisfies CallbackRoutes;
