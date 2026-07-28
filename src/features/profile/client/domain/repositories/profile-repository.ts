import 'client-only';

import type { Result } from 'neverthrow';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { Profile } from '@/features/profile/neutral/domain/entities/profile';

/**
 * Dependency-injection token for the client profile repository.
 */
export const PROFILE_REPOSITORY = Symbol('PROFILE_REPOSITORY');

/**
 * Coordinates browser-side profile route calls.
 */
export interface ProfileRepository {
  /**
   * Creates the current authenticated user's first profile name.
   */
  createProfileName(name: string): Promise<Result<Profile, Failure>>;
}
