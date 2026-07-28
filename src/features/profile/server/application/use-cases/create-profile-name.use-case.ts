import 'server-only';

import { UseCase } from '@/core/neutral/use-case-interfaces';
import type { Profile } from '@/features/profile/neutral/domain/entities/profile';
import type { ProfileRepository } from '@/features/profile/server/application/repositories/profile-repository';

/**
 * Creates the first app-owned profile name for the current authenticated user.
 */
export class CreateProfileNameUseCase implements UseCase<Profile, string> {
  constructor(private readonly profileRepository: ProfileRepository) {}

  /**
   * Validates and creates the current authenticated user's first profile name.
   */
  async execute(name: string) {
    return this.profileRepository.createProfileName(name);
  }
}
