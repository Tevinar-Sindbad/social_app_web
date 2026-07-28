import 'server-only';

import type { AxiosInstance } from 'axios';
import { guardRemoteDataSourceCall } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions-mapper';
import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { ProfileModel } from '@/features/profile/server/data/models/profile-model';

/**
 * Dependency-injection token for `ProfileRemoteDataSource`.
 */
export const PROFILE_REMOTE_DATA_SOURCE = Symbol('PROFILE_REMOTE_DATA_SOURCE');

/**
 * Remote boundary for protected backend profile requests.
 */
export interface ProfileRemoteDataSource {
  /**
   * Fetches the current authenticated user's profile.
   */
  getCurrentProfile(): Promise<ProfileModel>;

  /**
   * Creates the current authenticated user's first profile name.
   */
  createProfileName(name: string): Promise<ProfileModel>;
}

/**
 * Backend-facing implementation of `ProfileRemoteDataSource`.
 */
export class ProfileRemoteDataSourceImpl implements ProfileRemoteDataSource {
  constructor(private readonly axiosInstance: AxiosInstance) {}

  async getCurrentProfile(): Promise<ProfileModel> {
    return guardRemoteDataSourceCall(async () => {
      const response = await this.axiosInstance.get('/profile');
      const body = JsonReader.asObject(
        response.data,
        'response',
        'getCurrentProfile response payload',
      );

      return ProfileModel.fromJson(body);
    });
  }

  async createProfileName(name: string): Promise<ProfileModel> {
    return guardRemoteDataSourceCall(async () => {
      const response = await this.axiosInstance.post('/profile/name', {
        name,
      });
      const body = JsonReader.asObject(
        response.data,
        'response',
        'createProfileName response payload',
      );

      return ProfileModel.fromJson(body);
    });
  }
}
