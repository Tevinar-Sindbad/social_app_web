import 'client-only';

import type { AxiosInstance } from 'axios';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import { ProfileRepositoryImpl } from '@/features/profile/client/data/repositories/profile.repository-impl';
import { ProfileRouteDataSource } from '@/features/profile/client/data/sources/profile.route-data-source';
import {
  PROFILE_REPOSITORY,
  type ProfileRepository,
} from '@/features/profile/client/domain/repositories/profile-repository';
import { CreateProfileNameUseCase } from '@/features/profile/client/domain/use-cases/create-profile-name.use-case';
import {
  CREATE_PROFILE_NAME_MACHINE,
  type CreateProfileNameMachine,
  createProfileNameMachine,
} from '@/features/profile/client/presentation/xstate/machines/create-profile-name/create-profile-name.machine';
import { ROUTE_HANDLER_AXIOS } from '@/shell/client/dependencies/axios-factories';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';

/**
 * Registers profile feature client dependencies.
 */
export function registerProfileDependencies(
  clientContainer: DependencyContainer,
) {
  clientContainer.register(PROFILE_REPOSITORY, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ProfileRepositoryImpl({
          profileRouteDataSource: new ProfileRouteDataSource(
            container.resolve<AxiosInstance>(ROUTE_HANDLER_AXIOS),
          ),
          clientAppLogger: container.resolve(ClientAppLogger),
        }),
    ),
  });

  clientContainer.register(CreateProfileNameUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new CreateProfileNameUseCase(
          container.resolve<ProfileRepository>(PROFILE_REPOSITORY),
        ),
    ),
  });

  clientContainer.register<CreateProfileNameMachine>(
    CREATE_PROFILE_NAME_MACHINE,
    {
      useFactory: instanceCachingFactory(
        (container) => () =>
          createProfileNameMachine({
            createProfileNameUseCase: container.resolve(
              CreateProfileNameUseCase,
            ),
            clientAppLogger: container.resolve(ClientAppLogger),
          }),
      ),
    },
  );
}
