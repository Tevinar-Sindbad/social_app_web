import type { Profile } from '@/features/profile/neutral/domain/entities/profile';

/**
 * Semantic result of resolving the authenticated user's profile.
 */
export type AuthenticatedUserProfileResult =
  | Readonly<{
      kind: 'authenticatedUserProfile';
      profile: Profile;
    }>
  | Readonly<{
      kind: 'authenticatedUserProfileMissing';
    }>;
