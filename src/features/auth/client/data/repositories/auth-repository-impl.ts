import 'client-only';

import type { Failure } from '@/core/neutral/errors/failures/failure';
import { err, ok, type Result } from 'neverthrow';
import type { AuthSupabaseClient } from '@/features/auth/client/data/session/create-supabase-browser-client';
import { mapAuthExceptionToFailure } from '@/features/auth/client/domain/failures/auth-failures-mapper';
import type { AuthRepository } from '@/features/auth/client/domain/repositories/auth-repository';
import { callbackRoutes } from '@/shell/neutral/routes-contracts/callback-routes';

/**
 * Client auth repository backed directly by Supabase Auth.
 */
export class AuthRepositoryImpl implements AuthRepository {
  constructor(private readonly supabaseClient: AuthSupabaseClient) {}

  async signInWithEmailPassword(params: {
    email: string;
    password: string;
  }): Promise<Result<void, Failure>> {
    try {
      const { error } = await this.supabaseClient.auth.signInWithPassword({
        email: params.email,
        password: params.password,
      });

      if (error !== null) {
        return err(mapAuthExceptionToFailure(error));
      }

      return ok(undefined);
    } catch (error) {
      return err(mapAuthExceptionToFailure(error));
    }
  }

  async signUpWithEmailPassword(params: {
    email: string;
    password: string;
  }): Promise<Result<boolean, Failure>> {
    try {
      const { data, error } = await this.supabaseClient.auth.signUp({
        email: params.email,
        password: params.password,
        options: {
          // Builds the absolute callback URL that Supabase should use after email confirmation
          emailRedirectTo: new URL(
            callbackRoutes.auth.callback,
            globalThis.location.origin,
          ).toString(),
        },
      });

      if (error !== null) {
        return err(mapAuthExceptionToFailure(error));
      }

      return ok(data.session !== null);
    } catch (error) {
      return err(mapAuthExceptionToFailure(error));
    }
  }

  async resendSignUpConfirmationEmail(params: {
    email: string;
  }): Promise<Result<void, Failure>> {
    try {
      const { error } = await this.supabaseClient.auth.resend({
        type: 'signup',
        email: params.email,
        options: {
          // Builds the absolute callback URL that Supabase should use after email confirmation
          emailRedirectTo: new URL(
            callbackRoutes.auth.callback,
            globalThis.location.origin,
          ).toString(),
        },
      });

      if (error !== null) {
        return err(mapAuthExceptionToFailure(error));
      }

      return ok(undefined);
    } catch (error) {
      return err(mapAuthExceptionToFailure(error));
    }
  }

  async signOut(): Promise<Result<void, Failure>> {
    try {
      const { error } = await this.supabaseClient.auth.signOut();

      if (error !== null) {
        return err(mapAuthExceptionToFailure(error));
      }

      return ok(undefined);
    } catch (error) {
      return err(mapAuthExceptionToFailure(error));
    }
  }
}
