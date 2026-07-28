import 'client-only';

import type { Result } from 'neverthrow';
import { assign, emit, fromPromise, setup } from 'xstate';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { ProfileFailureMessages } from '@/features/profile/neutral/domain/failures/failure-messages';
import type { Profile } from '@/features/profile/neutral/domain/entities/profile';
import type { CreateProfileNameUseCase } from '@/features/profile/client/domain/use-cases/create-profile-name.use-case';
import type { CreateProfileNameContext } from './create-profile-name.context';
import type { CreateProfileNameEmittedEvent } from './create-profile-name.emitted-events';
import type { CreateProfileNameReceivedEvent } from './create-profile-name.received-events';

export const CREATE_PROFILE_NAME_MACHINE = Symbol(
  'CREATE_PROFILE_NAME_MACHINE',
);

export type CreateProfileNameMachine = () => ReturnType<
  typeof createProfileNameMachine
>;

/**
 * Creates the create-profile-name machine responsible for one onboarding
 * submission lifecycle.
 */
export function createProfileNameMachine(params: {
  createProfileNameUseCase: CreateProfileNameUseCase;
  clientAppLogger: ClientAppLogger;
}) {
  return setup({
    types: {
      context: {} as CreateProfileNameContext,
      events: {} as CreateProfileNameReceivedEvent,
      emitted: {} as CreateProfileNameEmittedEvent,
    },
    actors: {
      createProfileName: fromPromise<
        Result<Profile, Failure>,
        { name: string }
      >(({ input }) => params.createProfileNameUseCase.execute(input.name)),
    },
  }).createMachine({
    id: 'createProfileName',
    initial: 'ready',
    context: {
      errorMessage: null,
    },
    states: {
      ready: {
        on: {
          'createProfileName.submit': {
            target: 'submitting',
          },
        },
      },
      submitting: {
        entry: assign({
          errorMessage: null,
        }),
        invoke: {
          src: 'createProfileName',
          input: ({ event }) => ({
            name: event.name,
          }),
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
                  type: 'createProfileName.profileCreated',
                })),
              ],
            },
          ],
          onError: {
            target: 'ready',
            actions: [
              assign({
                errorMessage:
                  ProfileFailureMessages.unexpectedCreateProfileNameClientFailure,
              }),
              ({ event }) => {
                params.clientAppLogger.error(
                  'Unexpected create profile name machine error during createProfileName.',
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
