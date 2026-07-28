import 'server-only';

import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import type { PostRepository } from '@/features/post/server/application/repositories/post.repository';
import type { PostTopic } from '@/features/post/neutral/domain/value-objects/post-topic';
import type { Result } from 'neverthrow';
import { UseCase } from '@/core/neutral/use-case-interfaces';

/**
 * Input payload accepted by `CreatePostUseCase`.
 */
export interface CreatePostParams {
  /**
   * Post title.
   */
  readonly title: string;

  /**
   * Post content body.
   */
  readonly content: string;

  /**
   * Selected cover image file.
   */
  readonly image: File;

  /**
   * Selected topics attached to the post.
   */
  readonly topics: Array<PostTopic>;
}

/**
 * Creates one post by delegating to the server post repository.
 */
export class CreatePostUseCase implements UseCase<Post, CreatePostParams> {
  constructor(private readonly postRepository: PostRepository) {}

  /**
   * Delegates post creation to the server post repository.
   */
  execute(params: CreatePostParams): Promise<Result<Post, Failure>> {
    return this.postRepository.createPost({
      image: params.image,
      title: params.title,
      content: params.content,
      topics: params.topics,
    });
  }
}
