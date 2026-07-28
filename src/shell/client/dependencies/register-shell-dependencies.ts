import 'client-only';

import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import { SignOutCurrentUserUseCase } from '@/features/auth/client/domain/use-cases/sign-out-current-user.use-case';
import {
  CREATE_SIGN_OUT_MACHINE,
  type CreateSignOutMachine,
  createSignOutMachine,
} from '@/shell/client/session/xstate/machines/sign-out/sign-out.machine';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';

/**
 * Registers shell-level client dependencies layered on top of feature use
 * cases.
 */
export function registerShellDependencies(
  clientContainer: DependencyContainer,
) {
  clientContainer.register<CreateSignOutMachine>(CREATE_SIGN_OUT_MACHINE, {
    useFactory: instanceCachingFactory(
      (container) => () =>
        createSignOutMachine({
          signOutCurrentUserUseCase: container.resolve(
            SignOutCurrentUserUseCase,
          ),
          clientAppLogger: container.resolve(ClientAppLogger),
        }),
    ),
  });
}
