import 'client-only';

import type { AuthContext } from './auth.context';

/**
 * Returns the email currently tracked by the auth flow, when one was
 * requested and still matters to the machine.
 */
export function selectRequestedEmail(context: AuthContext) {
  return context.requestedEmail;
}

/**
 * Returns whether the auth machine is currently executing the sign-in flow.
 */
export function isAuthSigningIn(stateValue: string) {
  return stateValue === 'signingIn';
}

/**
 * Returns whether the auth machine is currently executing the sign-up flow.
 */
export function isAuthSigningUp(stateValue: string) {
  return stateValue === 'signingUp';
}

/**
 * Returns whether the auth machine is currently resending the confirmation
 * email.
 */
export function isAuthResendingConfirmationEmail(stateValue: string) {
  return stateValue === 'resendingConfirmationEmail';
}
