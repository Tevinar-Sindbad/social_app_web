import type { Failure } from '@/core/neutral/errors/failures/failure';
import {
  InvalidEmailFailure,
  InvalidPasswordFailure,
} from '@/features/auth/client/domain/failures/auth-failures';

const MINIMUM_PASSWORD_LENGTH = 6;
const MAXIMUM_EMAIL_LENGTH = 254;

/**
 * Validates email/password credentials before calling auth repositories.
 */
export function validateAuthEmailAndPassword(params: {
  email: string;
  password: string;
}): Failure | null {
  if (!isValidEmail(params.email)) {
    return new InvalidEmailFailure();
  }

  if (params.password.length < MINIMUM_PASSWORD_LENGTH) {
    return new InvalidPasswordFailure();
  }

  return null;
}

/**
 * Validates one auth email address before calling auth repositories.
 */
export function validateAuthEmail(email: string): Failure | null {
  if (!isValidEmail(email)) {
    return new InvalidEmailFailure();
  }

  return null;
}

function isValidEmail(email: string): boolean {
  if (email.length === 0 || email.length > MAXIMUM_EMAIL_LENGTH) {
    return false;
  }

  if (email.includes(' ')) {
    return false;
  }

  const atIndex = email.indexOf('@');
  if (atIndex <= 0 || atIndex !== email.lastIndexOf('@')) {
    return false;
  }

  const localPart = email.slice(0, atIndex);
  const domainPart = email.slice(atIndex + 1);

  if (localPart.length === 0 || domainPart.length === 0) {
    return false;
  }

  if (domainPart.startsWith('.') || domainPart.endsWith('.')) {
    return false;
  }

  const domainLabels = domainPart.split('.');
  if (domainLabels.length < 2) {
    return false;
  }

  return domainLabels.every((label) => label.length > 0);
}
