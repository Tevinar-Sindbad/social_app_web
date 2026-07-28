import type { AuthError } from '@supabase/supabase-js';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import {
  EmailAlreadyInUseFailure,
  EmailConfirmationLinkExpiredFailure,
  EmailNotConfirmedFailure,
  InvalidCredentialsFailure,
  InvalidEmailFailure,
  InvalidPasswordFailure,
  UnexpectedAuthenticationRequestFailure,
} from '@/features/auth/client/domain/failures/auth-failures';

/**
 * Maps client auth exceptions and Supabase auth errors into auth-owned
 * failures.
 */
export function mapAuthExceptionToFailure(error: unknown): Failure {
  if (!isAuthErrorLike(error)) {
    return new UnexpectedAuthenticationRequestFailure();
  }

  if (error.code === 'invalid_credentials' || error.code === 'invalid_grant') {
    return new InvalidCredentialsFailure();
  }

  if (error.code === 'email_not_confirmed') {
    return new EmailNotConfirmedFailure();
  }

  if (
    error.code === 'user_already_exists' ||
    /already registered|already exists|already in use/i.test(error.message)
  ) {
    return new EmailAlreadyInUseFailure();
  }

  if (error.code === 'email_address_invalid') {
    return new InvalidEmailFailure();
  }

  if (error.code === 'weak_password') {
    return new InvalidPasswordFailure();
  }

  if (_isExpiredEmailConfirmationLink(error)) {
    return new EmailConfirmationLinkExpiredFailure();
  }

  return new UnexpectedAuthenticationRequestFailure();
}

type AuthErrorLike = Pick<AuthError, 'message'> & {
  code?: string | null;
};

function isAuthErrorLike(error: unknown): error is AuthErrorLike {
  return (
    typeof error === 'object' &&
    error !== null &&
    'message' in error &&
    typeof error.message === 'string'
  );
}

function _isExpiredEmailConfirmationLink(error: AuthErrorLike): boolean {
  return (
    error.code === 'flow_state_expired' ||
    error.code === 'flow_state_not_found' ||
    error.code === 'otp_expired' ||
    /expired|invalid/i.test(error.message)
  );
}
