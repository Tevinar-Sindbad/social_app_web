import type { Profile } from '@/features/profile/neutral/domain/entities/profile';
import type { ProfileDto } from '@/features/profile/neutral/dto/profile-dto';

/**
 * Converts one neutral profile entity into a JSON-safe DTO.
 */
export function serializeProfile(profile: Profile): ProfileDto {
  return {
    id: profile.id,
    name: profile.name,
  };
}
