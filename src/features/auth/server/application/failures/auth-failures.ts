import 'server-only';

import { Failure } from '@/core/neutral/errors/failures/generic-failures';
import { AuthFailureMessages } from './auth-failure-messages';

/**
 * Failure raised when the auth callback points to an expired confirmation
 * flow.
 */
export class ExpiredAuthCallbackFailure extends Failure {
  constructor() {
    super(AuthFailureMessages.expiredAuthCallback);
  }
}
