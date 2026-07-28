import 'client-only';

import type { Post } from '@/features/post/neutral/domain/entities/post';

/**
 * Public events accepted by the post-list machine.
 */
export type PostListLoadNextSliceRequested = Readonly<{
  type: 'postList.loadNextSlice';
}>;

export type PostListPrependCreatedPostRequested = Readonly<{
  type: 'postList.prependCreatedPost';
  post: Post;
}>;

export type PostListReceivedEvent =
  PostListLoadNextSliceRequested | PostListPrependCreatedPostRequested;
