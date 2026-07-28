import { authErrorCodes } from '@/features/auth/neutral/callback-contracts/auth-error-codes';
import { AuthFailureMessages } from './auth-failure-messages';

/**
 * Maps auth callback query-string error codes to the initial user-facing
 * message shown on the sign-in screen.
 */
export function mapAuthCallbackErrorCodeToMessage(
  errorCode: string | null,
): string | null {
  if (errorCode === authErrorCodes.emailConfirmationExpired) {
    return AuthFailureMessages.confirmationLinkExpired;
  }

  if (errorCode === authErrorCodes.authCallbackFailed) {
    return AuthFailureMessages.unexpectedAuthCallback;
  }

  return null;
}
