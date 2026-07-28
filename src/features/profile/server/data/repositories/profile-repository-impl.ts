import 'server-only';

import { err, ok, type Result } from 'neverthrow';
import {
  type Failure,
  UnexpectedFailure,
} from '@/core/neutral/errors/failures/generic-failures';
import { RemoteServerException } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions';
import type { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import type { Profile } from '@/features/profile/neutral/domain/entities/profile';
import { mapProfileExceptionToFailure } from '@/features/profile/server/application/failures/profile-failures-mapper';
import type { ProfileRepository } from '@/features/profile/server/application/repositories/profile-repository';
import type { AuthenticatedUserProfileResult } from '@/features/profile/server/application/results/authenticated-user-profile-result';
import type { ProfileRemoteDataSource } from '@/features/profile/server/data/sources/profile-remote-data-source';

/**
 * Concrete `ProfileRepository` backed by backend profile endpoints.
 */
export class ProfileRepositoryImpl implements ProfileRepository {
  constructor(params: {
    profileRemoteDataSource: ProfileRemoteDataSource;
    appLogger: PinoAppLogger;
  }) {
    this.profileRemoteDataSource = params.profileRemoteDataSource;
    this.appLogger = params.appLogger;
  }

  private readonly profileRemoteDataSource: ProfileRemoteDataSource;
  private readonly appLogger: PinoAppLogger;

  async resolveAuthenticatedUserProfile(): Promise<
    Result<AuthenticatedUserProfileResult, Failure>
  > {
    try {
      const profile = await this.profileRemoteDataSource.getCurrentProfile();
      return ok({
        kind: 'authenticatedUserProfile',
        profile: profile.toEntity(),
      });
    } catch (error) {
      if (
        error instanceof RemoteServerException &&
        error.code === 'profile_not_found'
      ) {
        return ok({
          kind: 'authenticatedUserProfileMissing',
        });
      }

      const failure = mapProfileExceptionToFailure(error);

      if (failure instanceof UnexpectedFailure) {
        this.appLogger.error(
          'Failed to resolve the current profile unexpectedly',
          error,
        );
      }

      return err(failure);
    }
  }

  async createProfileName(name: string): Promise<Result<Profile, Failure>> {
    try {
      const profile =
        await this.profileRemoteDataSource.createProfileName(name);
      return ok(profile.toEntity());
    } catch (error) {
      const failure = mapProfileExceptionToFailure(error);

      if (failure instanceof UnexpectedFailure) {
        this.appLogger.error(
          'Failed to create the current profile unexpectedly',
          error,
        );
      }

      return err(failure);
    }
  }
}
