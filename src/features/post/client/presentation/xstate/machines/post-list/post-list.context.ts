import 'client-only';

import type { Post } from '@/features/post/neutral/domain/entities/post';

/**
 * Runtime context owned by the post-list controller.
 */
export type PostListContext = Readonly<{
  posts: Array<Post>;
  nextCursor: string | null;
  errorMessage: string | null;
}>;
