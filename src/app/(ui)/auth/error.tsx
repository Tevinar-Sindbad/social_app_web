'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';
import { appPrimaryRetryButtonClassName } from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { appCenteredMessagePanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import {
  appBodySmallClassName,
  appHeadlineMediumClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';

type AuthErrorProps = Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>;

/**
 * Route-segment error boundary for authentication pages, rendering recovery
 * UI for auth-page failures captured by Next.
 */
export default function AuthError({ error, reset }: AuthErrorProps) {
  useEffect(() => {
    Sentry.withScope((scope) => {
      scope.setTag('runtime', 'next-client');
      Sentry.captureException(error);
    });
  }, [error]);

  return (
    <main className="flex min-h-screen items-center justify-center bg-primary-background">
      <div className={appCenteredMessagePanelClassName}>
        <h1 className={appHeadlineMediumClassName}>
          Authentication screen failed to load
        </h1>
        <p className={`max-w-md ${appBodySmallClassName}`}>
          An unexpected error happened while rendering this authentication page.
        </p>
        <button
          type="button"
          onClick={reset}
          className={appPrimaryRetryButtonClassName}
        >
          Try again
        </button>
      </div>
    </main>
  );
}
