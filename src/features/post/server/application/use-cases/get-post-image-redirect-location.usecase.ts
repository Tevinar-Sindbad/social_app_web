import 'server-only';

import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import type { PostRepository } from '@/features/post/server/application/repositories/post.repository';
import { type Result } from 'neverthrow';
import { UseCase } from '@/core/neutral/use-case-interfaces';

/**
 * Input payload accepted by `GetPostImageRedirectLocationUseCase`.
 */
export interface GetPostImageRedirectLocationParams {
  /**
   * Stable identifier of the post whose image redirect should be resolved.
   */
  readonly postId: string;
}

/**
 * Loads the redirect location of one post image.
 */
export class GetPostImageRedirectLocationUseCase implements UseCase<
  string,
  GetPostImageRedirectLocationParams
> {
  constructor(private readonly postRepository: PostRepository) {}

  /**
   * Resolves the redirect location for the requested post image.
   */
  async execute(
    params: GetPostImageRedirectLocationParams,
  ): Promise<Result<string, Failure>> {
    return this.postRepository.getPostImageRedirectLocation(params.postId);
  }
}
