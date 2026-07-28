import 'client-only';

import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import { instanceCachingFactory, type DependencyContainer } from 'tsyringe';
import { AuthRepositoryImpl } from '@/features/auth/client/data/repositories/auth-repository-impl';
import {
  BROWSER_SUPABASE_CLIENT,
  type AuthSupabaseClient,
  createSupabaseBrowserClient,
} from '@/features/auth/client/data/session/create-supabase-browser-client';
import {
  AUTH_REPOSITORY,
  type AuthRepository,
} from '@/features/auth/client/domain/repositories/auth-repository';
import { ResendSignUpConfirmationEmailUseCase } from '@/features/auth/client/domain/use-cases/resend-sign-up-confirmation-email.use-case';
import { SignInWithEmailPasswordUseCase } from '@/features/auth/client/domain/use-cases/sign-in-with-email-password.use-case';
import { SignOutCurrentUserUseCase } from '@/features/auth/client/domain/use-cases/sign-out-current-user.use-case';
import { SignUpWithEmailPasswordUseCase } from '@/features/auth/client/domain/use-cases/sign-up-with-email-password.use-case';
import {
  CREATE_AUTH_MACHINE,
  type CreateAuthMachine,
  createAuthMachine,
} from '@/features/auth/client/presentation/xstate/machines/auth/auth.machine';

/**
 * Registers auth feature client dependencies.
 */
export function registerAuthDependencies(clientContainer: DependencyContainer) {
  clientContainer.register(BROWSER_SUPABASE_CLIENT, {
    useFactory: instanceCachingFactory(() => createSupabaseBrowserClient()),
  });

  clientContainer.register(AUTH_REPOSITORY, {
    useFactory: instanceCachingFactory(
      (container) =>
        new AuthRepositoryImpl(
          container.resolve<AuthSupabaseClient>(BROWSER_SUPABASE_CLIENT),
        ),
    ),
  });

  clientContainer.register(SignInWithEmailPasswordUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new SignInWithEmailPasswordUseCase(
          container.resolve<AuthRepository>(AUTH_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(SignUpWithEmailPasswordUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new SignUpWithEmailPasswordUseCase(
          container.resolve<AuthRepository>(AUTH_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(ResendSignUpConfirmationEmailUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new ResendSignUpConfirmationEmailUseCase(
          container.resolve<AuthRepository>(AUTH_REPOSITORY),
        ),
    ),
  });

  clientContainer.register(SignOutCurrentUserUseCase, {
    useFactory: instanceCachingFactory(
      (container) =>
        new SignOutCurrentUserUseCase(
          container.resolve<AuthRepository>(AUTH_REPOSITORY),
        ),
    ),
  });

  clientContainer.register<CreateAuthMachine>(CREATE_AUTH_MACHINE, {
    useFactory: instanceCachingFactory(
      (container) => () =>
        createAuthMachine({
          signInWithEmailPasswordUseCase: container.resolve(
            SignInWithEmailPasswordUseCase,
          ),
          signUpWithEmailPasswordUseCase: container.resolve(
            SignUpWithEmailPasswordUseCase,
          ),
          resendSignUpConfirmationEmailUseCase: container.resolve(
            ResendSignUpConfirmationEmailUseCase,
          ),
          clientAppLogger: container.resolve(ClientAppLogger),
        }),
    ),
  });
}
