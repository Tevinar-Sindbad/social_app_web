import { Failure } from '@/core/neutral/errors/failures/failure';
import { AuthFailureMessages } from '@/features/auth/client/domain/failures/auth-failure-messages';

/**
 * Failure raised when an auth email address is invalid.
 */
export class InvalidEmailFailure extends Failure {
  constructor() {
    super(AuthFailureMessages.invalidEmail);
  }
}

/**
 * Failure raised when an auth password does not satisfy client rules.
 */
export class InvalidPasswordFailure extends Failure {
  constructor() {
    super(AuthFailureMessages.invalidPassword);
  }
}

/**
 * Failure raised when submitted sign-in credentials are rejected.
 */
export class InvalidCredentialsFailure extends Failure {
  constructor() {
    super(AuthFailureMessages.invalidCredentials);
  }
}

/**
 * Failure raised when an email address is already registered.
 */
export class EmailAlreadyInUseFailure extends Failure {
  constructor() {
    super(AuthFailureMessages.emailAlreadyInUse);
  }
}

/**
 * Failure raised when a user tries to sign in before confirming their email.
 */
export class EmailNotConfirmedFailure extends Failure {
  constructor() {
    super(AuthFailureMessages.emailNotConfirmed);
  }
}

/**
 * Failure raised when an email confirmation link can no longer be used.
 */
export class EmailConfirmationLinkExpiredFailure extends Failure {
  constructor() {
    super(AuthFailureMessages.confirmationLinkExpired);
  }
}

/**
 * Failure raised when a client auth request fails in an unexpected way.
 */
export class UnexpectedAuthenticationRequestFailure extends Failure {
  constructor() {
    super(AuthFailureMessages.unexpectedAuthenticationRequest);
  }
}
