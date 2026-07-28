import 'client-only';

import type { PostListContext } from './post-list.context';

/**
 * Returns the current post array.
 */
export function selectPostList(context: PostListContext) {
  return context.posts;
}

/**
 * Returns the current post-list error message, if any.
 */
export function selectPostListErrorMessage(context: PostListContext) {
  return context.errorMessage;
}

/**
 * Returns whether one more post-list slice can be loaded.
 */
export function selectPostListHasMore(context: PostListContext) {
  return context.nextCursor !== null;
}

/**
 * Returns whether the post-list machine is currently loading one slice.
 */
export function isPostListLoading(stateValue: unknown): boolean {
  return stateValue === 'loading';
}
