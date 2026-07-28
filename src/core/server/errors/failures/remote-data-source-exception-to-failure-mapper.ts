import 'server-only';

import { CommonFailureMessages } from '@/core/neutral/errors/failures/failure-messages';
import {
  Failure,
  ForbiddenFailure,
  NetworkFailure,
  NotFoundFailure,
  UnauthorizedFailure,
  UnexpectedFailure,
  ValidationFailure,
} from '@/core/neutral/errors/failures/generic-failures';
import {
  RemoteInvalidResponseException,
  RemoteNetworkException,
  RemoteServerException,
  RemoteUnauthorizedException,
  RemoteUnexpectedException,
} from '../remote-data-source-exceptions/remote-data-source-exceptions';

/**
 * Maps one internal exception into the app-facing `Failure` hierarchy.
 */
export function mapRemoteDataSourceExceptionToFailure(error: unknown): Failure {
  if (error instanceof RemoteNetworkException) {
    return new NetworkFailure();
  }

  if (error instanceof RemoteUnauthorizedException) {
    return new UnauthorizedFailure();
  }

  if (error instanceof RemoteInvalidResponseException) {
    return new UnexpectedFailure();
  }

  if (error instanceof RemoteServerException) {
    return mapServerExceptionToFailure(error);
  }

  if (error instanceof RemoteUnexpectedException) {
    return new UnexpectedFailure();
  }

  return new UnexpectedFailure();
}

function mapServerExceptionToFailure(error: RemoteServerException): Failure {
  switch (error.code) {
    case 'bad_request':
    case 'validation_error':
      return new ValidationFailure(CommonFailureMessages.invalidRequest);

    case 'invalid_refresh_token':
    case 'invalid_access_token':
    case 'unauthorized':
      return new UnauthorizedFailure();

    case 'forbidden':
      return new ForbiddenFailure();

    case 'not_found':
      return new NotFoundFailure();

    case 'conflict':
      return new ValidationFailure(CommonFailureMessages.conflict);

    default:
      return mapServerExceptionStatusToFailure(error);
  }
}

function mapServerExceptionStatusToFailure(
  error: RemoteServerException,
): Failure {
  switch (error.statusCode) {
    case 400:
      return new ValidationFailure(CommonFailureMessages.invalidRequest);

    case 401:
      return new UnauthorizedFailure();

    case 403:
      return new ForbiddenFailure();

    case 404:
      return new NotFoundFailure();

    case 409:
      return new ValidationFailure(CommonFailureMessages.conflict);

    default:
      return new UnexpectedFailure();
  }
}
