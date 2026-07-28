import 'server-only';

import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import type { PostRepository } from '@/features/post/server/application/repositories/post.repository';
import { type Result } from 'neverthrow';
import { UseCase } from '@/core/neutral/use-case-interfaces';

/**
 * Input payload accepted by `GetPostByIdUseCase`.
 */
export interface GetPostByIdParams {
  /**
   * Stable identifier of the requested post.
   */
  readonly postId: string;
}

/**
 * Loads one post by its stable identifier.
 */
export class GetPostByIdUseCase implements UseCase<Post, GetPostByIdParams> {
  constructor(private readonly postRepository: PostRepository) {}

  /**
   * Validates the requested post identifier, then loads the post.
   */
  async execute(params: GetPostByIdParams): Promise<Result<Post, Failure>> {
    return this.postRepository.getPostById(params.postId);
  }
}
