'use client';

import 'client-only';

import * as Sentry from '@sentry/nextjs';
import { AppEnv } from '@/core/neutral/config/app-env-enum';
import { normalizeUnknownError } from '@/core/neutral/errors/normalize-unknown-error';
import { requirePublicAppEnv } from '@/core/neutral/config/require-public-env-variable';

/**
 * Client-side error logger that writes to the browser console in local
 * development and reports to Sentry elsewhere.
 */
export class ClientAppLogger {
  /**
   * Records one unexpected client-side error.
   */
  error(message: string, error?: unknown): void {
    const normalizedError = normalizeUnknownError(error, message);

    if (requirePublicAppEnv() === AppEnv.Local) {
      console.error(message, normalizedError ?? error);
      return;
    }

    if (normalizedError) {
      Sentry.withScope((scope) => {
        scope.setTag('runtime', 'next-client');
        Sentry.captureException(normalizedError);
      });
      return;
    }

    Sentry.withScope((scope) => {
      scope.setTag('runtime', 'next-client');
      Sentry.captureMessage(message, {
        level: 'error',
      });
    });
  }
}
