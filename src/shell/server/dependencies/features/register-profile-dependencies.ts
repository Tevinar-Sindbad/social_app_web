import 'server-only';

import type { AxiosInstance } from 'axios';
import { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import { ProfileRepositoryImpl } from '@/features/profile/server/data/repositories/profile-repository-impl';
import {
  PROFILE_REMOTE_DATA_SOURCE,
  ProfileRemoteDataSourceImpl,
  type ProfileRemoteDataSource,
} from '@/features/profile/server/data/sources/profile-remote-data-source';
import {
  PROFILE_REPOSITORY,
  type ProfileRepository,
} from '@/features/profile/server/application/repositories/profile-repository';
import { CreateProfileNameUseCase } from '@/features/profile/server/application/use-cases/create-profile-name.use-case';
import { ResolveAuthenticatedUserProfileUseCase } from '@/features/profile/server/application/use-cases/resolve-authenticated-user-profile.use-case';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';
import { AUTHED_SERVER_AXIOS } from '../axios-factories';

/**
 * Registers profile feature server dependencies.
 */
export function registerProfileDependencies(
  serverContainer: DependencyContainer,
) {
  serverContainer.register(PROFILE_REMOTE_DATA_SOURCE, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ProfileRemoteDataSourceImpl(
          container.resolve<AxiosInstance>(AUTHED_SERVER_AXIOS),
        ),
    ),
  });

  serverContainer.register(PROFILE_REPOSITORY, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ProfileRepositoryImpl({
          profileRemoteDataSource: container.resolve<ProfileRemoteDataSource>(
            PROFILE_REMOTE_DATA_SOURCE,
          ),
          appLogger: container.resolve(PinoAppLogger),
        }),
    ),
  });

  serverContainer.register(ResolveAuthenticatedUserProfileUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ResolveAuthenticatedUserProfileUseCase(
          container.resolve<ProfileRepository>(PROFILE_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(CreateProfileNameUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new CreateProfileNameUseCase(
          container.resolve<ProfileRepository>(PROFILE_REPOSITORY),
        ),
    ),
  });
}
