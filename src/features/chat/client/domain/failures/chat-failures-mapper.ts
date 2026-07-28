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
  type Failure,
  UnauthorizedFailure,
  UnexpectedFailure,
  ValidationFailure,
} from '@/core/neutral/errors/failures/generic-failures';

/**
 * Maps client-side chat transport failures into user-safe chat failures.
 */
export function mapChatClientErrorToFailure(error: unknown): Failure {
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
        return new UnexpectedFailure();
    }
  }

  if (error instanceof RouteNetworkException) {
    return new NetworkFailure();
  }

  if (
    error instanceof RouteInvalidResponseException ||
    error instanceof RouteUnexpectedException
  ) {
    return new UnexpectedFailure();
  }

  return new UnexpectedFailure();
}
