import { ok } from 'neverthrow';
import { ValidationFailure } from '@/core/neutral/errors/failures/generic-failures';
import type { ProfileRepository } from '@/features/profile/client/domain/repositories/profile-repository';
import { Profile } from '@/features/profile/neutral/domain/entities/profile';
import { ProfileFailureMessages } from '@/features/profile/neutral/domain/failures/failure-messages';
import { CreateProfileNameUseCase } from './create-profile-name.use-case';

describe('CreateProfileNameUseCase', () => {
  it('given a blank trimmed name when the use case executes then it returns a validation failure', async () => {
    const profileRepository: jest.Mocked<ProfileRepository> = {
      createProfileName: jest.fn(),
    };
    const useCase = new CreateProfileNameUseCase(profileRepository);

    const result = await useCase.execute('   ');

    expect(profileRepository.createProfileName).not.toHaveBeenCalled();
    expect(result.isErr()).toBe(true);

    if (result.isOk()) {
      throw new Error('Expected a validation failure result.');
    }

    expect(result.error).toBeInstanceOf(ValidationFailure);
    expect(result.error.message).toBe(ProfileFailureMessages.invalidName);
  });

  it('given a name with surrounding whitespace when the use case executes then it trims the name before delegating to the repository', async () => {
    const profile = new Profile({
      id: 'profile-1',
      name: 'Alice',
    });
    const profileRepository: jest.Mocked<ProfileRepository> = {
      createProfileName: jest.fn().mockResolvedValue(ok(profile)),
    };
    const useCase = new CreateProfileNameUseCase(profileRepository);

    const result = await useCase.execute('  Alice  ');

    expect(profileRepository.createProfileName).toHaveBeenCalledWith('Alice');
    expect(result).toEqual(ok(profile));
  });
});
