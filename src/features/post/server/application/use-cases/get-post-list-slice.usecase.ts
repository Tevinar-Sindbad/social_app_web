import 'server-only';

import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import type { PostRepository } from '@/features/post/server/application/repositories/post.repository';
import type { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import type { Result } from 'neverthrow';
import { UseCase } from '@/core/neutral/use-case-interfaces';

/**
 * Input payload accepted by `GetPostListSliceUseCase`.
 */
export interface GetPostListSliceParams {
  /**
   * Maximum number of posts to return.
   */
  readonly limit: number;

  /**
   * Opaque cursor of the next slice to load.
   */
  readonly cursor?: string;
}

/**
 * Loads one cursor-based post list slice as a one-shot request.
 */
export class GetPostListSliceUseCase implements UseCase<
  PostListSlice,
  GetPostListSliceParams
> {
  constructor(private readonly postRepository: PostRepository) {}

  /**
   * Delegates the list-slice load to the server post repository.
   */
  execute(
    params: GetPostListSliceParams,
  ): Promise<Result<PostListSlice, Failure>> {
    return this.postRepository.getPostListSlice({
      limit: params.limit,
      ...(params.cursor === undefined ? {} : { cursor: params.cursor }),
    });
  }
}
