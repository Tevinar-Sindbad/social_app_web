'use client';

import 'client-only';

/**
 * Route-handler request rejected with one non-success HTTP status.
 */
export class RouteRequestException extends Error {
  constructor(
    params: { status: number; message: string },
    options?: ErrorOptions,
  ) {
    super(params.message, options);
    this.name = 'RouteRequestException';
    this.status = params.status;
  }

  readonly status: number;
}

/**
 * Route-handler response shape was malformed for the expected transport
 * contract.
 */
export class RouteInvalidResponseException extends Error {
  constructor(
    params: { message: string; code?: string },
    options?: ErrorOptions,
  ) {
    super(params.message, options);
    this.name = 'RouteInvalidResponseException';
    if (params.code !== undefined) {
      this.code = params.code;
    }
  }

  readonly code?: string;
}

/**
 * Browser could not reach one route handler reliably.
 */
export class RouteNetworkException extends Error {
  constructor(
    params: { message: string; code?: string },
    options?: ErrorOptions,
  ) {
    super(params.message, options);
    this.name = 'RouteNetworkException';
    if (params.code !== undefined) {
      this.code = params.code;
    }
  }

  readonly code?: string;
}

/**
 * Unclassified local exception raised while calling one route handler.
 */
export class RouteUnexpectedException extends Error {
  constructor(
    params: { message: string; code?: string },
    options?: ErrorOptions,
  ) {
    super(params.message, options);
    this.name = 'RouteUnexpectedException';
    if (params.code !== undefined) {
      this.code = params.code;
    }
  }

  readonly code?: string;
}
