import { err, ok } from 'neverthrow';
import { waitFor } from '@testing-library/react';
import { createActor } from 'xstate';
import { ValidationFailure } from '@/core/neutral/errors/failures/generic-failures';
import { Profile } from '@/features/profile/neutral/domain/entities/profile';
import { ProfileFailureMessages } from '@/features/profile/neutral/domain/failures/failure-messages';
import type { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { CreateProfileNameUseCase } from '@/features/profile/client/domain/use-cases/create-profile-name.use-case';
import { createProfileNameMachine } from './create-profile-name.machine';

describe('createProfileNameMachine', () => {
  function createTestActor(params: {
    execute: jest.MockedFunction<CreateProfileNameUseCase['execute']>;
    logger?: ClientAppLogger;
  }) {
    const actor = createActor(
      createProfileNameMachine({
        createProfileNameUseCase: {
          execute: params.execute,
        } as unknown as CreateProfileNameUseCase,
        clientAppLogger: (params.logger ?? {
          error: jest.fn(),
        }) as ClientAppLogger,
      }),
    );

    return actor;
  }

  it('given a successful submission when the machine handles createProfileName.submit then it emits profileCreated and returns to ready', async () => {
    const execute: jest.MockedFunction<CreateProfileNameUseCase['execute']> =
      jest.fn();
    execute.mockResolvedValue(
      ok(
        new Profile({
          id: 'profile-1',
          name: 'Alice',
        }),
      ),
    );
    const actor = createTestActor({ execute });
    const emittedEvents: Array<{ type: string }> = [];

    actor.on('createProfileName.profileCreated', (event) => {
      emittedEvents.push(event);
    });
    actor.start();

    actor.send({
      type: 'createProfileName.submit',
      name: 'Alice',
    });

    expect(actor.getSnapshot().value).toBe('submitting');

    await waitFor(() => {
      expect(actor.getSnapshot().value).toBe('ready');
    });

    expect(actor.getSnapshot().context.errorMessage).toBeNull();
    expect(emittedEvents).toEqual([
      {
        type: 'createProfileName.profileCreated',
      },
    ]);
  });

  it('given a failed use-case result when the machine handles createProfileName.submit then it stores the failure message in context', async () => {
    const execute: jest.MockedFunction<CreateProfileNameUseCase['execute']> =
      jest.fn();
    execute.mockResolvedValue(
      err(new ValidationFailure('Name already taken.')),
    );
    const actor = createTestActor({ execute });

    actor.start();
    actor.send({
      type: 'createProfileName.submit',
      name: 'Alice',
    });

    await waitFor(() => {
      expect(actor.getSnapshot().value).toBe('ready');
    });

    expect(actor.getSnapshot().context.errorMessage).toBe(
      'Name already taken.',
    );
  });

  it('given a thrown actor error when the machine handles createProfileName.submit then it logs the error and stores the unexpected failure message', async () => {
    const thrownError = new Error('boom');
    const execute: jest.MockedFunction<CreateProfileNameUseCase['execute']> =
      jest.fn();
    execute.mockRejectedValue(thrownError);
    const logger = {
      error: jest.fn(),
    };
    const actor = createTestActor({ execute, logger });

    actor.start();
    actor.send({
      type: 'createProfileName.submit',
      name: 'Alice',
    });

    await waitFor(() => {
      expect(actor.getSnapshot().value).toBe('ready');
    });

    expect(actor.getSnapshot().context.errorMessage).toBe(
      ProfileFailureMessages.unexpectedCreateProfileNameClientFailure,
    );
    expect(logger.error).toHaveBeenCalledWith(
      'Unexpected create profile name machine error during createProfileName.',
      thrownError,
    );
  });
});
