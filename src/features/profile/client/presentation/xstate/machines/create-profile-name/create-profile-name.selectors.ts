import 'client-only';

import type { CreateProfileNameContext } from './create-profile-name.context';

/**
 * Returns the current create-profile-name failure message, if any.
 */
export function selectCreateProfileNameErrorMessage(
  context: CreateProfileNameContext,
) {
  return context.errorMessage;
}

/**
 * Returns whether the create-profile-name machine is currently submitting.
 */
export function isCreateProfileNameLoading(stateValue: string) {
  return stateValue === 'submitting';
}
