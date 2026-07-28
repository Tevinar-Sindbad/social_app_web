import 'server-only';

/**
 * Backend error payload normalized from the public HTTP error contract.
 */
export class RemoteServerException extends Error {
  constructor(params: {
    message: string;
    code: string;
    statusCode: number;
    path: string;
    timestamp: Date;
  }) {
    super(params.message);
    this.name = 'RemoteServerException';
    this.code = params.code;
    this.statusCode = params.statusCode;
    this.path = params.path;
    this.timestamp = params.timestamp;
  }

  readonly code: string;
  readonly statusCode: number;
  readonly path: string;
  readonly timestamp: Date;
}

/**
 * Malformed or incomplete backend response on a path that was expected to
 * succeed.
 */
export class RemoteInvalidResponseException extends Error {
  constructor(
    params: { message: string; code?: string },
    options?: ErrorOptions,
  ) {
    super(params.message, options);
    this.name = 'RemoteInvalidResponseException';
    if (params.code !== undefined) {
      this.code = params.code;
    }
  }

  readonly code?: string;
}

/**
 * Unclassified local exception raised by the client itself.
 */
export class RemoteUnexpectedException extends Error {
  /**
   * Creates an `UnexpectedException`.
   */
  constructor(
    params: { message: string; code?: string },
    options?: ErrorOptions,
  ) {
    super(params.message, options);
    this.name = 'RemoteUnexpectedException';
    if (params.code !== undefined) {
      this.code = params.code;
    }
  }

  readonly code?: string;
}

/**
 * Transport-level connectivity failure while attempting to reach the backend.
 */
export class RemoteNetworkException extends Error {
  constructor(params: { message: string; code?: string }) {
    super(params.message);
    this.name = 'RemoteNetworkException';
    if (params.code !== undefined) {
      this.code = params.code;
    }
  }

  readonly code?: string;
}

/**
 * Local authentication or authorization precondition failure.
 */
export class RemoteUnauthorizedException extends Error {
  constructor(params: { message: string; code?: string }) {
    super(params.message);
    this.name = 'RemoteUnauthorizedException';
    if (params.code !== undefined) {
      this.code = params.code;
    }
  }

  readonly code?: string;
}
