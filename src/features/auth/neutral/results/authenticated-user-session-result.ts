import type { AuthenticatedUser } from '@/features/auth/neutral/entities/authenticated-user';

/**
 * Semantic result of resolving the authenticated user session from the server
 * request.
 */
export type AuthenticatedUserSessionResult =
  | Readonly<{
      kind: 'authenticatedUserSession';
      user: AuthenticatedUser;
    }>
  | Readonly<{
      kind: 'unauthenticatedUserSession';
    }>;
