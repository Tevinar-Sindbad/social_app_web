import 'server-only';

import { err, ok, type Result } from 'neverthrow';
import {
  type Failure,
  UnexpectedFailure,
} from '@/core/neutral/errors/failures/generic-failures';
import type { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import { AuthenticatedUser } from '@/features/auth/neutral/entities/authenticated-user';
import type { AuthenticatedUserSessionResult } from '@/features/auth/neutral/results/authenticated-user-session-result';
import { ExpiredAuthCallbackFailure } from '@/features/auth/server/application/failures/auth-failures';
import type { AuthRepository } from '@/features/auth/server/application/repositories/auth.repository';
import { createRequestSupabaseServerClient } from '@/features/auth/server/data/session/create-request-supabase-server-client';

const expiredAuthCallbackErrorCodes = new Set([
  'flow_state_expired',
  'flow_state_not_found',
  'otp_expired',
]);

/**
 * Supabase-backed implementation of `AuthSessionRepository`.
 */
export class AuthSessionRepositoryImpl implements AuthRepository {
  constructor(params: { appLogger: PinoAppLogger }) {
    this.appLogger = params.appLogger;
  }

  private readonly appLogger: PinoAppLogger;

  async resolveAuthenticatedUserSession(): Promise<
    Result<AuthenticatedUserSessionResult, Failure>
  > {
    try {
      const supabase = await createRequestSupabaseServerClient();
      const { data, error } = await supabase.auth.getClaims();

      // Case where there is no user logged in
      if (error !== null || data === null) {
        return ok({
          kind: 'unauthenticatedUserSession',
        });
      }

      const authenticatedUserId = data.claims.sub;
      const authenticatedUserEmail =
        typeof data.claims.email === 'string' ? data.claims.email : null;

      return ok({
        kind: 'authenticatedUserSession',
        user: new AuthenticatedUser({
          id: authenticatedUserId,
          email: authenticatedUserEmail,
        }),
      });
    } catch (error) {
      this.appLogger.error(
        'Resolve current authenticated user failed unexpectedly',
        error,
      );
      return err(new UnexpectedFailure());
    }
  }

  async completeAuthCallback(params: {
    code: string | null;
    errorCode: string | null;
  }): Promise<Result<void, Failure>> {
    if (
      params.errorCode !== null &&
      expiredAuthCallbackErrorCodes.has(params.errorCode)
    ) {
      return err(new ExpiredAuthCallbackFailure());
    }

    if (params.errorCode !== null) {
      this.appLogger.error(
        'Auth callback failed unexpectedly with a non-expired provider error code',
        {
          errorCode: params.errorCode,
        },
      );
      return err(new UnexpectedFailure());
    }

    if (params.code === null) {
      this.appLogger.error(
        'Auth callback failed unexpectedly because no callback code was provided',
      );
      return err(new UnexpectedFailure());
    }

    try {
      const supabase = await createRequestSupabaseServerClient();
      const { error } = await supabase.auth.exchangeCodeForSession(params.code);

      if (error !== null) {
        this.appLogger.error(
          'Auth callback code exchange failed unexpectedly',
          error,
        );
        return err(new UnexpectedFailure());
      }

      return ok(undefined);
    } catch (error) {
      this.appLogger.error(
        'Auth callback code exchange threw unexpectedly',
        error,
      );
      return err(new UnexpectedFailure());
    }
  }
}
