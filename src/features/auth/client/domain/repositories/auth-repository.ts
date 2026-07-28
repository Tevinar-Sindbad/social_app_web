import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { Result } from 'neverthrow';

/**
 * Dependency-injection token for `AuthRepository`.
 */
export const AUTH_REPOSITORY = Symbol('AUTH_REPOSITORY');

/**
 * Coordinates client-side Supabase authentication mutations.
 */
export interface AuthRepository {
  /**
   * Signs in with email and password.
   */
  signInWithEmailPassword(params: {
    email: string;
    password: string;
  }): Promise<Result<void, Failure>>;

  /**
   * Signs up with email and password.
   * Returns right(true) if signup succeeded
   */
  signUpWithEmailPassword(params: {
    email: string;
    password: string;
  }): Promise<Result<boolean, Failure>>;

  /**
   * Resends the sign-up email confirmation message.
   */
  resendSignUpConfirmationEmail(params: {
    email: string;
  }): Promise<Result<void, Failure>>;

  /**
   * Signs out the current authenticated user.
   */
  signOut(): Promise<Result<void, Failure>>;
}
