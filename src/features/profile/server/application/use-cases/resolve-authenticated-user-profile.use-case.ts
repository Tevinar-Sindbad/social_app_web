import 'server-only';

import { NoParamsUseCase } from '@/core/neutral/use-case-interfaces';
import type { ProfileRepository } from '@/features/profile/server/application/repositories/profile-repository';
import type { AuthenticatedUserProfileResult } from '@/features/profile/server/application/results/authenticated-user-profile-result';

/**
 * Resolves the authenticated user's profile state.
 */
export class ResolveAuthenticatedUserProfileUseCase implements NoParamsUseCase<AuthenticatedUserProfileResult> {
  constructor(private readonly profileRepository: ProfileRepository) {}

  /**
   * Resolves whether the authenticated user already has an app-owned profile.
   */
  execute() {
    return this.profileRepository.resolveAuthenticatedUserProfile();
  }
}
