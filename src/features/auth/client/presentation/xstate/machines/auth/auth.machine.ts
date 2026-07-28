import 'client-only';

import type { Result } from 'neverthrow';
import { assign, emit, fromPromise, setup } from 'xstate';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { AuthFailureMessages } from '@/features/auth/client/domain/failures/auth-failure-messages';
import { EmailNotConfirmedFailure } from '@/features/auth/client/domain/failures/auth-failures';
import type { ResendSignUpConfirmationEmailUseCase } from '@/features/auth/client/domain/use-cases/resend-sign-up-confirmation-email.use-case';
import type { SignInWithEmailPasswordUseCase } from '@/features/auth/client/domain/use-cases/sign-in-with-email-password.use-case';
import type { SignUpWithEmailPasswordUseCase } from '@/features/auth/client/domain/use-cases/sign-up-with-email-password.use-case';
import type { AuthContext } from './auth.context';
import type { AuthEmittedEvent } from './auth.emitted-events';
import type {
  AuthReceivedEvent,
  AuthSubmitSignInRequested,
  AuthSubmitSignUpRequested,
} from './auth.received-events';

export const CREATE_AUTH_MACHINE = Symbol('CREATE_AUTH_MACHINE');

export type CreateAuthMachine = () => ReturnType<typeof createAuthMachine>;

/**
 * Creates the auth machine responsible for sign-in, sign-up, and confirmation
 * email resend flows.
 */
export function createAuthMachine(params: {
  signInWithEmailPasswordUseCase: SignInWithEmailPasswordUseCase;
  signUpWithEmailPasswordUseCase: SignUpWithEmailPasswordUseCase;
  resendSignUpConfirmationEmailUseCase: ResendSignUpConfirmationEmailUseCase;
  clientAppLogger: ClientAppLogger;
}) {
  return setup({
    types: {
      context: {} as AuthContext,
      events: {} as AuthReceivedEvent,
      // Auth failures are emitted instead of stored in context because this
      // shared actor spans several auth pages. The error is a transient UI
      // reaction and should not persist across page changes.
      emitted: {} as AuthEmittedEvent,
    },
    actors: {
      signIn: fromPromise<
        Result<void, Failure>,
        { email: string; password: string }
      >(({ input }) =>
        params.signInWithEmailPasswordUseCase.execute({
          email: input.email,
          password: input.password,
        }),
      ),
      signUp: fromPromise<
        Result<boolean, Failure>,
        { email: string; password: string }
      >(({ input }) =>
        params.signUpWithEmailPasswordUseCase.execute({
          email: input.email,
          password: input.password,
        }),
      ),
      resendConfirmationEmail: fromPromise<
        Result<void, Failure>,
        { email: string }
      >(({ input }) =>
        params.resendSignUpConfirmationEmailUseCase.execute({
          email: input.email,
        }),
      ),
    },
  }).createMachine({
    id: 'auth',
    initial: 'ready',
    context: {
      requestedEmail: null,
    },
    states: {
      ready: {
        on: {
          'auth.submitSignIn': {
            target: 'signingIn',
            actions: assign({
              requestedEmail: ({ event }) => event.email,
            }),
          },
          'auth.submitSignUp': {
            target: 'signingUp',
            actions: assign({
              requestedEmail: ({ event }) => event.email,
            }),
          },
          'auth.resendConfirmationEmail': {
            target: 'resendingConfirmationEmail',
          },
        },
      },
      signingIn: {
        invoke: {
          src: 'signIn',
          input: ({ event }) => ({
            email: (event as AuthSubmitSignInRequested).email,
            password: (event as AuthSubmitSignInRequested).password,
          }),
          onDone: [
            {
              guard: ({ event }) =>
                event.output.isErr() &&
                event.output.error instanceof EmailNotConfirmedFailure,
              target: 'ready',
              actions: [
                assign(({ context }) => ({
                  requestedEmail: context.requestedEmail,
                })),
                emit(() => ({
                  type: 'auth.confirmEmailRequired',
                })),
              ],
            },
            {
              guard: ({ event }) => event.output.isErr(),
              target: 'ready',
              actions: [
                assign({
                  requestedEmail: null,
                }),
                emit(({ event }) => ({
                  type: 'auth.signInFailed',
                  message: (event.output as { error: Failure }).error.message,
                })),
              ],
            },
            {
              target: 'ready',
              actions: [
                assign({
                  requestedEmail: null,
                }),
                emit(() => ({
                  type: 'auth.signedIn',
                })),
              ],
            },
          ],
          onError: {
            target: 'ready',
            actions: [
              assign({
                requestedEmail: null,
              }),
              emit(() => ({
                type: 'auth.signInFailed',
                message: AuthFailureMessages.unexpectedAuthenticationRequest,
              })),
              ({ event }) => {
                params.clientAppLogger.error(
                  'Unexpected auth machine error during signIn.',
                  event.error,
                );
              },
            ],
          },
        },
      },
      signingUp: {
        invoke: {
          src: 'signUp',
          input: ({ event }) => ({
            email: (event as AuthSubmitSignUpRequested).email,
            password: (event as AuthSubmitSignUpRequested).password,
          }),
          onDone: [
            {
              guard: ({ event }) => event.output.isErr(),
              target: 'ready',
              actions: [
                assign({
                  requestedEmail: null,
                }),
                emit(({ event }) => ({
                  type: 'auth.signUpFailed',
                  message: (event.output as { error: Failure }).error.message,
                })),
              ],
            },
            {
              guard: ({ event }) =>
                event.output.isOk() && event.output.value === true,
              target: 'ready',
              actions: [
                assign({
                  requestedEmail: null,
                }),
                emit(() => ({
                  type: 'auth.signedIn',
                })),
              ],
            },
            {
              target: 'ready',
              actions: [
                assign(({ context }) => ({
                  requestedEmail: context.requestedEmail,
                })),
                emit(() => ({
                  type: 'auth.confirmEmailRequired',
                })),
              ],
            },
          ],
          onError: {
            target: 'ready',
            actions: [
              assign({
                requestedEmail: null,
              }),
              emit(() => ({
                type: 'auth.signUpFailed',
                message: AuthFailureMessages.unexpectedAuthenticationRequest,
              })),
              ({ event }) => {
                params.clientAppLogger.error(
                  'Unexpected auth machine error during signUp.',
                  event.error,
                );
              },
            ],
          },
        },
      },
      resendingConfirmationEmail: {
        invoke: {
          src: 'resendConfirmationEmail',
          input: ({ event }) => ({
            email: event.email,
          }),
          onDone: [
            {
              guard: ({ event }) => event.output.isErr(),
              target: 'ready',
              actions: emit(({ event }) => ({
                type: 'auth.resendConfirmationEmailFailed',
                message: (event.output as { error: Failure }).error.message,
              })),
            },
            {
              target: 'ready',
              actions: emit(() => ({
                type: 'auth.confirmationEmailResent',
              })),
            },
          ],
          onError: {
            target: 'ready',
            actions: [
              emit(() => ({
                type: 'auth.resendConfirmationEmailFailed',
                message: AuthFailureMessages.unexpectedAuthenticationRequest,
              })),
              ({ event }) => {
                params.clientAppLogger.error(
                  'Unexpected auth machine error during resendConfirmationEmail.',
                  event.error,
                );
              },
            ],
          },
        },
      },
    },
  });
}
