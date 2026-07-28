import { Profile } from '@/features/profile/neutral/domain/entities/profile';
import type { ProfileDto } from '@/features/profile/neutral/dto/profile-dto';

/**
 * Converts one profile DTO into the neutral profile entity.
 */
export function deserializeProfile(dto: ProfileDto): Profile {
  return new Profile({
    id: dto.id,
    name: dto.name,
  });
}
