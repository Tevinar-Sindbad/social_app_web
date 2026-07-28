import 'server-only';

import { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import { AuthSessionRepositoryImpl } from '@/features/auth/server/data/repositories/auth.repository-impl';
import {
  AUTH_SESSION_REPOSITORY,
  type AuthRepository,
} from '@/features/auth/server/application/repositories/auth.repository';
import { CompleteAuthCallbackUseCase } from '@/features/auth/server/application/use-cases/complete-auth-callback.use-case';
import { ResolveAuthenticatedUserSessionUseCase } from '@/features/auth/server/application/use-cases/resolve-authenticated-user-session.use-case';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';

/**
 * Registers auth feature server dependencies.
 */
export function registerAuthDependencies(serverContainer: DependencyContainer) {
  serverContainer.register(AUTH_SESSION_REPOSITORY, {
    useFactory: instanceCachingFactory(
      (container) =>
        new AuthSessionRepositoryImpl({
          appLogger: container.resolve(PinoAppLogger),
        }),
    ),
  });

  serverContainer.register(ResolveAuthenticatedUserSessionUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ResolveAuthenticatedUserSessionUseCase(
          container.resolve<AuthRepository>(AUTH_SESSION_REPOSITORY),
        ),
    ),
  });

  serverContainer.register(CompleteAuthCallbackUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new CompleteAuthCallbackUseCase(
          container.resolve<AuthRepository>(AUTH_SESSION_REPOSITORY),
        ),
    ),
  });
}
