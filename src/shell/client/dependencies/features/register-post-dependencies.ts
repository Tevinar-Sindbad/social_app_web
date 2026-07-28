import 'client-only';

import type { AxiosInstance } from 'axios';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import { PostRepositoryImpl } from '@/features/post/client/data/repositories/post.repository-impl';
import { PostRouteDataSource } from '@/features/post/client/data/sources/post.route-data-source';
import {
  POST_REPOSITORY as POST_CLIENT_REPOSITORY,
  type PostRepository as ClientPostRepository,
} from '@/features/post/client/domain/repositories/post-repository';
import { CreatePostUseCase } from '@/features/post/client/domain/use-cases/create-post.use-case';
import { GetPostListSliceUseCase } from '@/features/post/client/domain/use-cases/get-post-list-slice.use-case';
import {
  CREATE_CREATE_POST_MACHINE,
  type CreateCreatePostMachine,
  createCreatePostMachine,
} from '@/features/post/client/presentation/xstate/machines/create-post/create-post.machine';
import {
  CREATE_POST_LIST_MACHINE,
  type CreatePostListMachine,
  createPostListMachine,
} from '@/features/post/client/presentation/xstate/machines/post-list/post-list.machine';
import { ROUTE_HANDLER_AXIOS } from '@/shell/client/dependencies/axios-factories';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';

/**
 * Registers post feature client dependencies.
 */
export function registerPostDependencies(clientContainer: DependencyContainer) {
  clientContainer.register(POST_CLIENT_REPOSITORY, {
    useFactory: instanceCachingFactory(
      (container) =>
        new PostRepositoryImpl({
          postRouteDataSource: new PostRouteDataSource(
            container.resolve<AxiosInstance>(ROUTE_HANDLER_AXIOS),
          ),
          clientAppLogger: container.resolve(ClientAppLogger),
        }),
    ),
  });

  clientContainer.register(GetPostListSliceUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new GetPostListSliceUseCase(
          container.resolve<ClientPostRepository>(POST_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(CreatePostUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new CreatePostUseCase(
          container.resolve<ClientPostRepository>(POST_CLIENT_REPOSITORY),
        ),
    ),
  });

  clientContainer.register<CreatePostListMachine>(CREATE_POST_LIST_MACHINE, {
    useFactory: instanceCachingFactory(
      (container) => () =>
        createPostListMachine({
          getPostListSliceUseCase: container.resolve(GetPostListSliceUseCase),
          clientAppLogger: container.resolve(ClientAppLogger),
        }),
    ),
  });

  clientContainer.register<CreateCreatePostMachine>(
    CREATE_CREATE_POST_MACHINE,
    {
      useFactory: instanceCachingFactory(
        (container) => () =>
          createCreatePostMachine({
            createPostUseCase: container.resolve(CreatePostUseCase),
            clientAppLogger: container.resolve(ClientAppLogger),
          }),
      ),
    },
  );
}
