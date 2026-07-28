import 'client-only';

import type { CreatePostContext } from './create-post.context';

/**
 * Returns the current create-post failure message, if any.
 */
export function selectCreatePostErrorMessage(context: CreatePostContext) {
  return context.errorMessage;
}

/**
 * Returns whether the create-post machine is currently submitting one post.
 */
export function isCreatePostLoading(stateValue: string) {
  return stateValue === 'submitting';
}
