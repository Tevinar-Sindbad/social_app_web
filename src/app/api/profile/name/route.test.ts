/** @jest-environment node */

import { err, ok } from 'neverthrow';
import { ValidationFailure } from '@/core/neutral/errors/failures/generic-failures';
import { CommonFailureMessages } from '@/core/neutral/errors/failures/failure-messages';
import { CreateProfileNameUseCase } from '@/features/profile/server/application/use-cases/create-profile-name.use-case';
import { Profile } from '@/features/profile/neutral/domain/entities/profile';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';
import { POST } from './route';

const mockExecute = jest.fn();

jest.mock('@/shell/server/dependencies/init-dependencies', () => ({
  serverContainer: {
    resolve: jest.fn(),
  },
}));

const mockResolve = jest.mocked(serverContainer.resolve);

describe('POST /api/profile/name', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    mockResolve.mockReturnValue({
      execute: mockExecute,
    });
  });

  it('given an invalid request body when POST is called then it returns 400 with the invalid request message', async () => {
    const response = await POST(
      new Request('http://localhost/api/profile/name', {
        method: 'POST',
        body: JSON.stringify({}),
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      message: CommonFailureMessages.invalidRequest,
    });
    expect(mockResolve).not.toHaveBeenCalled();
  });

  it('given a valid payload and a successful use case when POST is called then it returns 201 with the serialized profile', async () => {
    mockExecute.mockResolvedValue(
      ok(
        new Profile({
          id: 'profile-1',
          name: 'Alice',
        }),
      ),
    );

    const response = await POST(
      new Request('http://localhost/api/profile/name', {
        method: 'POST',
        body: JSON.stringify({ name: 'Alice' }),
      }),
    );

    expect(mockResolve).toHaveBeenCalledWith(CreateProfileNameUseCase);
    expect(mockExecute).toHaveBeenCalledWith('Alice');
    expect(response.status).toBe(201);
    await expect(response.json()).resolves.toEqual({
      id: 'profile-1',
      name: 'Alice',
    });
  });

  it('given a valid payload and a failing use case when POST is called then it returns the mapped failure response', async () => {
    mockExecute.mockResolvedValue(
      err(new ValidationFailure('Please enter a valid profile name.')),
    );

    const response = await POST(
      new Request('http://localhost/api/profile/name', {
        method: 'POST',
        body: JSON.stringify({ name: 'Alice' }),
      }),
    );

    expect(response.status).toBe(400);
    await expect(response.json()).resolves.toEqual({
      message: 'Please enter a valid profile name.',
    });
  });
});
