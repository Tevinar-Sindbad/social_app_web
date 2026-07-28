import type { Post } from '@/features/post/neutral/domain/entities/post';

/**
 * One cursor-based slice of post results.
 */
export class PostListSlice {
  constructor(params: { posts: Array<Post>; nextCursor: string | null }) {
    this.posts = params.posts;
    this.nextCursor = params.nextCursor;
  }

  /**
   * Posts returned for the requested slice.
   */
  readonly posts: Array<Post>;

  /**
   * Opaque cursor used to request the next slice, when available.
   */
  readonly nextCursor: string | null;
}
