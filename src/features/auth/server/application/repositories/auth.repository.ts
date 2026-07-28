import 'server-only';

import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import type { AuthenticatedUserSessionResult } from '@/features/auth/neutral/results/authenticated-user-session-result';
import type { Result } from 'neverthrow';

/**
 * Dependency-injection token for `AuthSessionRepository`.
 */
export const AUTH_SESSION_REPOSITORY = Symbol('AUTH_SESSION_REPOSITORY');

/**
 * Resolves the authenticated user attached to the current server request and
 * performs request-bound Supabase auth session work.
 */
export interface AuthRepository {
  /**
   * Reads the current authenticated user from the server-side Supabase
   * session.
   */
  resolveAuthenticatedUserSession(): Promise<
    Result<AuthenticatedUserSessionResult, Failure>
  >;

  /**
   * Completes one auth callback from its raw provider query parameters.
   */
  completeAuthCallback(params: {
    code: string | null;
    errorCode: string | null;
  }): Promise<Result<void, Failure>>;
}
