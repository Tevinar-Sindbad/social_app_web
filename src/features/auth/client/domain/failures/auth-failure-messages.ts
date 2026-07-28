/**
 * Authentication-specific user-facing failure messages for client-side auth
 * mutations.
 */
export const AuthFailureMessages = {
  invalidEmail: 'Please enter a valid email address.',
  invalidPassword: 'Password must be at least 6 characters long.',
  invalidCredentials: 'Invalid email or password.',
  emailAlreadyInUse: 'This email is already in use.',
  emailNotConfirmed: 'Please confirm your email before signing in.',
  confirmationLinkExpired:
    'This confirmation link has expired. Request a new one.',
  unexpectedAuthCallback:
    'This confirmation link can no longer complete in this browser. If you already confirmed your email, sign in. Otherwise request a new confirmation email.',
  unexpectedAuthenticationRequest: 'Unexpected authentication request failure.',
} as const;
