import 'server-only';

import { NextResponse } from 'next/server';
import {
  ForbiddenFailure,
  NetworkFailure,
  NotFoundFailure,
  UnauthorizedFailure,
  ValidationFailure,
  type Failure,
} from '@/core/neutral/errors/failures/generic-failures';

/**
 * Builds one standard JSON error response from an app failure.
 */
export function createFailureJsonResponse(failure: Failure): NextResponse {
  return NextResponse.json(
    {
      message: failure.message,
    },
    {
      status: mapFailureToStatusCode(failure),
    },
  );
}

/**
 * Maps one app failure into the HTTP status code that route handlers should
 * expose to client-side callers.
 */
function mapFailureToStatusCode(failure: Failure): number {
  if (failure instanceof ValidationFailure) {
    return 400;
  }

  if (failure instanceof UnauthorizedFailure) {
    return 401;
  }

  if (failure instanceof ForbiddenFailure) {
    return 403;
  }

  if (failure instanceof NotFoundFailure) {
    return 404;
  }

  if (failure instanceof NetworkFailure) {
    return 502;
  }

  // If the failure is not one of the above, we assume it is an UnexpectedFailure
  return 500;
}
