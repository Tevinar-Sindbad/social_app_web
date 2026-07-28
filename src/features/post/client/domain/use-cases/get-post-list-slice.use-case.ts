import 'client-only';

import type { UseCase } from '@/core/neutral/use-case-interfaces';
import type { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import type { PostRepository } from '@/features/post/client/domain/repositories/post-repository';

/**
 * Loads one cursor-based slice of posts for the browser post feed.
 */
export class GetPostListSliceUseCase implements UseCase<
  PostListSlice,
  { limit: number; cursor?: string }
> {
  constructor(private readonly postRepository: PostRepository) {}

  /**
   * Delegates the post-list slice load to the client post repository.
   */
  execute(params: { limit: number; cursor?: string }) {
    return this.postRepository.getPostListSlice(params);
  }
}
