'use client';

import * as Sentry from '@sentry/nextjs';
import { useEffect } from 'react';
import { appPrimaryRetryButtonClassName } from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { appCenteredMessagePanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import {
  appBodySmallClassName,
  appHeadlineMediumClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';

type ProtectedErrorProps = Readonly<{
  error: Error & { digest?: string };
  reset: () => void;
}>;

/**
 * Route-segment error boundary for the protected UI area, rendering recovery
 * UI for protected-page failures captured by Next.
 */
export default function ProtectedError({ error, reset }: ProtectedErrorProps) {
  useEffect(() => {
    Sentry.withScope((scope) => {
      scope.setTag('runtime', 'next-client');
      Sentry.captureException(error);
    });
  }, [error]);

  return (
    <div className="app-scrollbar-secondary flex min-h-0 flex-1 flex-col overflow-y-auto">
      <div className="flex min-h-full items-center justify-center">
        <div className={appCenteredMessagePanelClassName}>
          <h1 className={appHeadlineMediumClassName}>
            Protected page failed to load
          </h1>
          <p className={`max-w-md ${appBodySmallClassName}`}>
            An unexpected error happened while rendering this protected area.
          </p>
          <button
            type="button"
            onClick={reset}
            className={appPrimaryRetryButtonClassName}
          >
            Try again
          </button>
        </div>
      </div>
    </div>
  );
}
