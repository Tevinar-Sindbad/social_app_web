import 'server-only';

import { err, ok, type Result } from 'neverthrow';
import {
  UnexpectedFailure,
  type Failure,
} from '@/core/neutral/errors/failures/generic-failures';
import type { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import type { PostRepository } from '@/features/post/server/application/repositories/post.repository';
import { mapPostExceptionToFailure } from '@/features/post/server/application/failures/post.failures-mapper';
import type { PostTopic } from '@/features/post/neutral/domain/value-objects/post-topic';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import type { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import type { PostRemoteDataSource } from '@/features/post/server/data/sources/post-remote-data-source';

/**
 * Concrete `PostRepository` that coordinates backend post requests.
 */
export class PostRepositoryImpl implements PostRepository {
  constructor(params: {
    postRemoteDataSource: PostRemoteDataSource;
    appLogger: PinoAppLogger;
  }) {
    this.postRemoteDataSource = params.postRemoteDataSource;
    this.appLogger = params.appLogger;
  }

  private readonly postRemoteDataSource: PostRemoteDataSource;
  private readonly appLogger: PinoAppLogger;

  async createPost(params: {
    image: File;
    title: string;
    content: string;
    topics: Array<PostTopic>;
  }): Promise<Result<Post, Failure>> {
    try {
      const post = await this.postRemoteDataSource.createPost({
        title: params.title,
        content: params.content,
        image: params.image,
        topics: params.topics,
      });

      return ok(post.toEntity());
    } catch (error) {
      const failure = mapPostExceptionToFailure(error);

      if (failure instanceof UnexpectedFailure) {
        this.appLogger.error('Create post failed unexpectedly', error);
      }

      return err(failure);
    }
  }

  async getPostListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<PostListSlice, Failure>> {
    try {
      const slice = await this.postRemoteDataSource.getPostListSlice({
        limit: params.limit,
        ...(params.cursor === undefined ? {} : { cursor: params.cursor }),
      });

      return ok(slice.toReadModel());
    } catch (error) {
      const failure = mapPostExceptionToFailure(error);

      if (failure instanceof UnexpectedFailure) {
        this.appLogger.error('Get post list slice failed unexpectedly', error);
      }

      return err(failure);
    }
  }

  async getPostById(postId: string): Promise<Result<Post, Failure>> {
    try {
      const post = await this.postRemoteDataSource.getPostById(postId);

      return ok(post.toEntity());
    } catch (error) {
      const failure = mapPostExceptionToFailure(error);

      if (failure instanceof UnexpectedFailure) {
        this.appLogger.error('Get post by id failed unexpectedly', error);
      }

      return err(failure);
    }
  }

  async getPostImageRedirectLocation(
    postId: string,
  ): Promise<Result<string, Failure>> {
    try {
      const location =
        await this.postRemoteDataSource.getPostImageRedirectLocation(postId);

      return ok(location);
    } catch (error) {
      const failure = mapPostExceptionToFailure(error);

      if (failure instanceof UnexpectedFailure) {
        this.appLogger.error(
          'Get post image redirect location failed unexpectedly',
          error,
        );
      }

      return err(failure);
    }
  }
}
