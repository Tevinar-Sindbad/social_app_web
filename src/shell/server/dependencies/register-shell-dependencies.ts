import 'server-only';

import { ResolveAuthenticatedUserSessionUseCase } from '@/features/auth/server/application/use-cases/resolve-authenticated-user-session.use-case';
import { ResolveAuthenticatedUserProfileUseCase } from '@/features/profile/server/application/use-cases/resolve-authenticated-user-profile.use-case';
import { ResolveAuthenticatedAppUserProfileUseCase } from '@/shell/server/session/usecases/resolve-authenticated-app-user-profile.use-case';
import { ResolveAuthenticatedAppUserSessionUseCase } from '@/shell/server/session/usecases/resolve-authenticated-app-user-session.use-case';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';

/**
 * Registers shell-level server application dependencies.
 */
export function registerShellDependencies(
  serverContainer: DependencyContainer,
) {
  serverContainer.register(ResolveAuthenticatedAppUserSessionUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ResolveAuthenticatedAppUserSessionUseCase(
          container.resolve(ResolveAuthenticatedUserSessionUseCase),
        ),
    ),
  });

  serverContainer.register(ResolveAuthenticatedAppUserProfileUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ResolveAuthenticatedAppUserProfileUseCase(
          container.resolve(ResolveAuthenticatedUserProfileUseCase),
        ),
    ),
  });
}
