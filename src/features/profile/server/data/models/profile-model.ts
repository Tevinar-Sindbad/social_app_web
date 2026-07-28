import 'server-only';

import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { Profile } from '@/features/profile/neutral/domain/entities/profile';

/**
 * Data-layer representation of one backend profile payload.
 */
export class ProfileModel {
  constructor(params: { id: string; name: string }) {
    this.id = params.id;
    this.name = params.name;
  }

  readonly id: string;
  readonly name: string;

  /**
   * Builds a `ProfileModel` from a backend JSON payload.
   */
  static fromJson(json: Record<string, unknown>): ProfileModel {
    return new ProfileModel({
      id: JsonReader.readString(json, 'id', 'Profile payload'),
      name: JsonReader.readString(json, 'name', 'Profile payload'),
    });
  }

  /**
   * Converts the data model into the domain `Profile` entity.
   */
  toEntity(): Profile {
    return new Profile({
      id: this.id,
      name: this.name,
    });
  }
}
