import 'client-only';

import {
  RouteInvalidResponseException,
  RouteNetworkException,
  RouteRequestException,
  RouteUnexpectedException,
} from '@/core/client/errors/route-data-source-exceptions/route-data-source-exceptions';
import {
  ForbiddenFailure,
  NetworkFailure,
  NotFoundFailure,
  Failure,
  UnauthorizedFailure,
  ValidationFailure,
} from '@/core/neutral/errors/failures/generic-failures';

export const fallbackPostClientErrorMessage =
  'Unexpected post request failure.';

class UnexpectedPostClientFailure extends Failure {
  constructor() {
    super(fallbackPostClientErrorMessage);
  }
}

/**
 * Maps client-side post transport failures into user-safe app failures.
 */
export function mapPostClientErrorToFailure(error: unknown): Failure {
  if (error instanceof RouteRequestException) {
    switch (error.status) {
      case 400:
        return new ValidationFailure(error.message);
      case 401:
        return new UnauthorizedFailure();
      case 403:
        return new ForbiddenFailure();
      case 404:
        return new NotFoundFailure();
      default:
        return new UnexpectedPostClientFailure();
    }
  }

  if (error instanceof RouteNetworkException) {
    return new NetworkFailure();
  }

  if (
    error instanceof RouteInvalidResponseException ||
    error instanceof RouteUnexpectedException
  ) {
    return new UnexpectedPostClientFailure();
  }

  return new UnexpectedPostClientFailure();
}
