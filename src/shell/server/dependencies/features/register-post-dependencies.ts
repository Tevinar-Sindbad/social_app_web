import 'server-only';

import type { AxiosInstance } from 'axios';
import { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import { PostRepositoryImpl } from '@/features/post/server/data/repositories/post-repository-impl';
import {
  POST_REMOTE_DATA_SOURCE,
  PostRemoteDataSourceImpl,
  type PostRemoteDataSource,
} from '@/features/post/server/data/sources/post-remote-data-source';
import {
  POST_REPOSITORY,
  type PostRepository,
} from '@/features/post/server/application/repositories/post.repository';
import { CreatePostUseCase } from '@/features/post/server/application/use-cases/create-post.usecase';
import { GetPostByIdUseCase } from '@/features/post/server/application/use-cases/get-post-by-id.usecase';
import { GetPostImageRedirectLocationUseCase } from '@/features/post/server/application/use-cases/get-post-image-redirect-location.usecase';
import { GetPostListSliceUseCase } from '@/features/post/server/application/use-cases/get-post-list-slice.usecase';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';
import { AUTHED_SERVER_AXIOS } from '../axios-factories';

/**
 * Registers post feature server dependencies.
 */
export function registerPostDependencies(serverContainer: DependencyContainer) {
  serverContainer.register(POST_REMOTE_DATA_SOURCE, {
    useFactory: instanceCachingFactory(
      (container) =>
        new PostRemoteDataSourceImpl(
          container.resolve<AxiosInstance>(AUTHED_SERVER_AXIOS),
        ),
    ),
  });

  serverContainer.register(POST_REPOSITORY, {
    useFactory: instanceCachingFactory(
      (container) =>
        new PostRepositoryImpl({
          postRemoteDataSource: container.resolve<PostRemoteDataSource>(
            POST_REMOTE_DATA_SOURCE,
          ),
          appLogger: container.resolve(PinoAppLogger),
        }),
    ),
  });

  serverContainer.register(CreatePostUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new CreatePostUseCase(
          container.resolve<PostRepository>(POST_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(GetPostListSliceUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetPostListSliceUseCase(
          container.resolve<PostRepository>(POST_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(GetPostByIdUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetPostByIdUseCase(
          container.resolve<PostRepository>(POST_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(GetPostImageRedirectLocationUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetPostImageRedirectLocationUseCase(
          container.resolve<PostRepository>(POST_REPOSITORY),
        ),
    ),
  });
}
