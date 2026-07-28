import 'client-only';

import {
  RouteInvalidResponseException,
  RouteNetworkException,
  RouteRequestException,
  RouteUnexpectedException,
} from '@/core/client/errors/route-data-source-exceptions/route-data-source-exceptions';
import {
  Failure,
  ForbiddenFailure,
  NetworkFailure,
  UnauthorizedFailure,
  ValidationFailure,
} from '@/core/neutral/errors/failures/generic-failures';
import { ProfileFailureMessages } from '@/features/profile/neutral/domain/failures/failure-messages';

class UnexpectedProfileClientFailure extends Failure {
  constructor() {
    super(ProfileFailureMessages.unexpectedCreateProfileNameClientFailure);
  }
}

/**
 * Maps client-side profile transport failures into user-safe failures.
 */
export function mapProfileClientErrorToFailure(error: unknown): Failure {
  if (error instanceof RouteRequestException) {
    switch (error.status) {
      case 400:
        return new ValidationFailure(error.message);
      case 401:
        return new UnauthorizedFailure();
      case 403:
        return new ForbiddenFailure();
      default:
        return new UnexpectedProfileClientFailure();
    }
  }

  if (error instanceof RouteNetworkException) {
    return new NetworkFailure();
  }

  if (
    error instanceof RouteInvalidResponseException ||
    error instanceof RouteUnexpectedException
  ) {
    return new UnexpectedProfileClientFailure();
  }

  return new UnexpectedProfileClientFailure();
}
