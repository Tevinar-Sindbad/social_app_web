import 'client-only';

import type { SignOutContext } from './sign-out.context';

/**
 * Returns the current sign-out failure message, if any.
 */
export function selectSignOutErrorMessage(context: SignOutContext) {
  return context.errorMessage;
}

/**
 * Returns whether the sign-out machine is currently signing out.
 */
export function isSignOutLoading(stateValue: string) {
  return stateValue === 'signingOut';
}
