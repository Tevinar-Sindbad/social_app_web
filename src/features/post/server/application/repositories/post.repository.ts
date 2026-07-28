import 'server-only';

import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import type { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import type { PostTopic } from '@/features/post/neutral/domain/value-objects/post-topic';
import type { Result } from 'neverthrow';

/**
 * Dependency-injection token for `PostRepository`.
 */
export const POST_REPOSITORY = Symbol('POST_REPOSITORY');

/**
 * Domain contract for post creation and post-list pagination.
 */
export interface PostRepository {
  /**
   * Creates one post from the submitted payload.
   */
  createPost(params: {
    image: File;
    title: string;
    content: string;
    topics: Array<PostTopic>;
  }): Promise<Result<Post, Failure>>;

  /**
   * Loads one cursor-based post list slice.
   */
  getPostListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<PostListSlice, Failure>>;

  /**
   * Loads one post by its stable identifier.
   */
  getPostById(postId: string): Promise<Result<Post, Failure>>;

  /**
   * Resolves the redirect location of one post image.
   */
  getPostImageRedirectLocation(
    postId: string,
  ): Promise<Result<string, Failure>>;
}
