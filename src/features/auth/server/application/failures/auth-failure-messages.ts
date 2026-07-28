import 'server-only';

/**
 * Authentication-specific failure messages for semantic server-side auth
 * failures that must remain distinguishable from generic unexpected errors.
 */
export const AuthFailureMessages = {
  expiredAuthCallback: 'The email confirmation callback has expired.',
} as const;
