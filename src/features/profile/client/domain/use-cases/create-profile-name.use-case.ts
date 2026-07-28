import 'client-only';

import { err } from 'neverthrow';
import { ValidationFailure } from '@/core/neutral/errors/failures/generic-failures';
import { UseCase } from '@/core/neutral/use-case-interfaces';
import type { Profile } from '@/features/profile/neutral/domain/entities/profile';
import { ProfileFailureMessages } from '@/features/profile/neutral/domain/failures/failure-messages';
import type { ProfileRepository } from '@/features/profile/client/domain/repositories/profile-repository';

/**
 * Validates and creates the current profile name from the browser.
 */
export class CreateProfileNameUseCase implements UseCase<Profile, string> {
  constructor(private readonly profileRepository: ProfileRepository) {}

  /**
   * Validates browser-side input before delegating to the client repository.
   */
  async execute(name: string) {
    const trimmedName = name.trim();

    if (trimmedName.length === 0) {
      return err(new ValidationFailure(ProfileFailureMessages.invalidName));
    }

    return this.profileRepository.createProfileName(trimmedName);
  }
}
