'use client';

import 'client-only';

import { err, ok, type Result } from 'neverthrow';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { UnexpectedFailure } from '@/core/neutral/errors/failures/generic-failures';
import { deserializePostListSlice } from '@/features/post/neutral/deserializers/deserialize-post-list-slice';
import { deserializePost } from '@/features/post/neutral/deserializers/deserialize-post';
import type { PostRouteDataSource } from '@/features/post/client/data/sources/post.route-data-source';
import { mapPostClientErrorToFailure } from '@/features/post/client/domain/failures/post-failures-mapper';
import type { PostRepository } from '@/features/post/client/domain/repositories/post-repository';
import type { PostListSlice } from '@/features/post/neutral/domain/read-models/post-list-slice';
import type { Post } from '@/features/post/neutral/domain/entities/post';
import type { PostTopic } from '@/features/post/neutral/domain/value-objects/post-topic';

/**
 * Browser-side `PostRepository` backed by Next.js route handlers.
 */
export class PostRepositoryImpl implements PostRepository {
  constructor(params: {
    postRouteDataSource: PostRouteDataSource;
    clientAppLogger: ClientAppLogger;
  }) {
    this.postRouteDataSource = params.postRouteDataSource;
    this.clientAppLogger = params.clientAppLogger;
  }

  private readonly postRouteDataSource: PostRouteDataSource;
  private readonly clientAppLogger: ClientAppLogger;

  async getPostListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<PostListSlice, Failure>> {
    try {
      const slice = await this.postRouteDataSource.getPostListSlice(params);
      return ok(deserializePostListSlice(slice));
    } catch (error) {
      return err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'getPostListSlice',
        }),
      );
    }
  }

  async createPost(params: {
    image: File;
    title: string;
    content: string;
    topics: Array<PostTopic>;
  }): Promise<Result<Post, Failure>> {
    try {
      const post = await this.postRouteDataSource.createPost(params);
      return ok(deserializePost(post));
    } catch (error) {
      return err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'createPost',
        }),
      );
    }
  }

  private mapRepositoryErrorToFailure(params: {
    error: unknown;
    operation: string;
  }): Failure {
    const failure = mapPostClientErrorToFailure(params.error);

    if (failure instanceof UnexpectedFailure) {
      this.clientAppLogger.error(
        `Unexpected post client repository failure during ${params.operation}.`,
        params.error,
      );
    }

    return failure;
  }
}
