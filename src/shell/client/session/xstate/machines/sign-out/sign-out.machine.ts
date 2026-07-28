import 'client-only';

import type { Result } from 'neverthrow';
import { assign, emit, fromPromise, setup } from 'xstate';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { AuthFailureMessages } from '@/features/auth/client/domain/failures/auth-failure-messages';
import type { SignOutCurrentUserUseCase } from '@/features/auth/client/domain/use-cases/sign-out-current-user.use-case';
import type { SignOutContext } from './sign-out.context';
import type { SignOutEmittedEvent } from './sign-out.emitted-events';
import type { SignOutReceivedEvent } from './sign-out.received-events';

export const CREATE_SIGN_OUT_MACHINE = Symbol('CREATE_SIGN_OUT_MACHINE');

export type CreateSignOutMachine = () => ReturnType<
  typeof createSignOutMachine
>;

/**
 * Creates the shell sign-out machine responsible for one sign-out submission
 * lifecycle.
 */
export function createSignOutMachine(params: {
  signOutCurrentUserUseCase: SignOutCurrentUserUseCase;
  clientAppLogger: ClientAppLogger;
}) {
  return setup({
    types: {
      context: {} as SignOutContext,
      events: {} as SignOutReceivedEvent,
      emitted: {} as SignOutEmittedEvent,
    },
    actors: {
      signOut: fromPromise<Result<void, Failure>>(() =>
        params.signOutCurrentUserUseCase.execute(),
      ),
    },
  }).createMachine({
    id: 'signOut',
    initial: 'ready',
    context: {
      errorMessage: null,
    },
    states: {
      ready: {
        on: {
          'signOut.submit': {
            target: 'signingOut',
            actions: assign({
              errorMessage: null,
            }),
          },
        },
      },
      signingOut: {
        invoke: {
          src: 'signOut',
          onDone: [
            {
              guard: ({ event }) => event.output.isErr(),
              target: 'ready',
              actions: assign(({ event }) => {
                const failure = event.output as { error: Failure };

                return {
                  errorMessage: failure.error.message,
                };
              }),
            },
            {
              target: 'ready',
              actions: [
                assign({
                  errorMessage: null,
                }),
                emit(() => ({
                  type: 'signOut.signedOut',
                })),
              ],
            },
          ],
          onError: {
            target: 'ready',
            actions: [
              assign({
                errorMessage:
                  AuthFailureMessages.unexpectedAuthenticationRequest,
              }),
              ({ event }) => {
                params.clientAppLogger.error(
                  'Unexpected sign-out machine error during signOut.',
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
