import 'server-only';

import { RemoteServerException } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions';
import { mapRemoteDataSourceExceptionToFailure } from '@/core/server/errors/failures/remote-data-source-exception-to-failure-mapper';
import {
  type Failure,
  ValidationFailure,
} from '@/core/neutral/errors/failures/generic-failures';
import { ProfileFailureMessages } from '@/features/profile/neutral/domain/failures/failure-messages';

/**
 * Maps profile-specific backend failures first, then delegates generic cases
 * to the shared core mapper.
 */
export function mapProfileExceptionToFailure(error: unknown): Failure {
  if (!(error instanceof RemoteServerException)) {
    return mapRemoteDataSourceExceptionToFailure(error);
  }

  switch (error.code) {
    case 'invalid_name':
      return new ValidationFailure(ProfileFailureMessages.invalidName);

    case 'profile_already_exists':
      return new ValidationFailure(ProfileFailureMessages.profileAlreadyExists);

    default:
      return mapRemoteDataSourceExceptionToFailure(error);
  }
}
