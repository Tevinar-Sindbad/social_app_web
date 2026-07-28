'use client';

import * as Sentry from '@sentry/nextjs';
import NextError from 'next/error';
import { useEffect } from 'react';
import { appPrimaryRetryButtonClassName } from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { appCenteredMessagePanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';

type GlobalErrorProps = Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>;

/**
 * Top-level application error boundary used when a route-specific boundary
 * does not handle the failure.
 */
export default function GlobalError({ error, reset }: GlobalErrorProps) {
  useEffect(() => {
    Sentry.withScope((scope) => {
      scope.setTag('runtime', 'next-client');
      Sentry.captureException(error);
    });
  }, [error]);

  return (
    <html lang="en" className="h-full antialiased">
      <body>
        <main className="flex min-h-screen items-center justify-center bg-primary-background">
          <div className={appCenteredMessagePanelClassName}>
            <NextError statusCode={0} />
            <button
              type="button"
              onClick={reset}
              className={appPrimaryRetryButtonClassName}
            >
              Retry
            </button>
          </div>
        </main>
      </body>
    </html>
  );
}
