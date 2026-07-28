import 'server-only';

import type { Result } from 'neverthrow';
import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import type { Profile } from '@/features/profile/neutral/domain/entities/profile';
import type { AuthenticatedUserProfileResult } from '@/features/profile/server/application/results/authenticated-user-profile-result';

/**
 * Dependency-injection token for the profile server repository.
 */
export const PROFILE_REPOSITORY = Symbol('PROFILE_REPOSITORY');

/**
 * Coordinates protected backend profile requests.
 */
export interface ProfileRepository {
  /**
   * Resolves the current authenticated user's profile state.
   */
  resolveAuthenticatedUserProfile(): Promise<
    Result<AuthenticatedUserProfileResult, Failure>
  >;

  /**
   * Creates the current authenticated user's first profile name.
   */
  createProfileName(name: string): Promise<Result<Profile, Failure>>;
}
