/**
 * Auth-specific error codes exchanged through auth route query parameters.
 */
export const authErrorCodes = {
  emailConfirmationExpired: 'email-confirmation-expired',
  authCallbackFailed: 'auth-callback-failed',
} as const;

export type AuthErrorCode =
  (typeof authErrorCodes)[keyof typeof authErrorCodes];
