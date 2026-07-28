'use client';

import 'client-only';

import { err, ok, type Result } from 'neverthrow';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { UnexpectedFailure } from '@/core/neutral/errors/failures/generic-failures';
import { deserializeProfile } from '@/features/profile/neutral/deserializers/deserialize-profile';
import type { Profile } from '@/features/profile/neutral/domain/entities/profile';
import { mapProfileClientErrorToFailure } from '@/features/profile/client/domain/failures/profile-failures-mapper';
import type { ProfileRepository } from '@/features/profile/client/domain/repositories/profile-repository';
import type { ProfileRouteDataSource } from '@/features/profile/client/data/sources/profile.route-data-source';

/**
 * Browser-side profile repository backed by Next.js route handlers.
 */
export class ProfileRepositoryImpl implements ProfileRepository {
  constructor(params: {
    profileRouteDataSource: ProfileRouteDataSource;
    clientAppLogger: ClientAppLogger;
  }) {
    this.profileRouteDataSource = params.profileRouteDataSource;
    this.clientAppLogger = params.clientAppLogger;
  }

  private readonly profileRouteDataSource: ProfileRouteDataSource;
  private readonly clientAppLogger: ClientAppLogger;

  async createProfileName(name: string): Promise<Result<Profile, Failure>> {
    try {
      const profile = await this.profileRouteDataSource.createProfileName(name);
      return ok(deserializeProfile(profile));
    } catch (error) {
      const failure = mapProfileClientErrorToFailure(error);

      if (failure instanceof UnexpectedFailure) {
        this.clientAppLogger.error(
          'Unexpected profile client repository failure during createProfileName.',
          error,
        );
      }

      return err(failure);
    }
  }
}
