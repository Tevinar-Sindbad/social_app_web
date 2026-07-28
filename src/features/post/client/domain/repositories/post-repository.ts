import 'client-only';

import type { Result } from 'neverthrow';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import type { PostTopic } from '@/features/post/neutral/domain/value-objects/post-topic';

/**
 * Dependency-injection token for the client post repository.
 */
export const POST_REPOSITORY = Symbol('POST_REPOSITORY');

/**
 * Coordinates browser-side post route calls.
 */
export interface PostRepository {
  /**
   * Fetches one cursor-based slice of posts.
   */
  getPostListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<PostListSlice, Failure>>;

  /**
   * Creates one new post from the browser.
   */
  createPost(params: {
    image: File;
    title: string;
    content: string;
    topics: Array<PostTopic>;
  }): Promise<Result<Post, Failure>>;
}
