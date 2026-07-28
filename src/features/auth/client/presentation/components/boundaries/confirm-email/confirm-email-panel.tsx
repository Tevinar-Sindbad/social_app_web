'use client';

import { MailCheck } from 'lucide-react';
import Link from 'next/link';
import {
  appPrimaryActionButtonClassName,
  appPrimaryTextLinkClassName,
} from '@/core/neutral/ui/tailwind-class-names/button.class-names';
import { appFormPanelClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import {
  appBodyMediumClassName,
  appHeadlineLargeClassName,
  appLabelSmallClassName,
} from '@/core/neutral/ui/tailwind-class-names/typography.class-names';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { useConfirmEmailPanel } from './use-confirm-email-panel';

/**
 * Page panel shown while the user still needs to confirm their email.
 */
export function ConfirmEmailPanel() {
  const { errorMessage, successMessage, canResend, isLoading, handleResend } =
    useConfirmEmailPanel();

  return (
    <div className={appFormPanelClassName}>
      <div className="flex h-16 w-16 items-center justify-center rounded-full bg-primary-green-muted text-primary-green">
        <MailCheck size={30} strokeWidth={2.1} />
      </div>

      <div className="flex flex-col gap-2">
        <p
          className={`${appLabelSmallClassName} font-semibold uppercase tracking-[0.28em]`}
        >
          One last step
        </p>
        <h1 className={appHeadlineLargeClassName}>Confirm your email</h1>
      </div>

      <p className={appBodyMediumClassName}>
        We sent you a confirmation link. Open it from your email to continue in
        the app.
      </p>

      {canResend ? (
        <button
          type="button"
          disabled={isLoading}
          onClick={handleResend}
          className={`${appPrimaryActionButtonClassName} min-h-13.75 w-full px-5`}
        >
          {isLoading ? 'Sending...' : 'Resend email'}
        </button>
      ) : (
        <p className="text-center text-sm text-muted-foreground">
          Return to sign in if you need to request a new confirmation email.
        </p>
      )}

      <div role="alert" className="min-h-5 text-sm text-error">
        {errorMessage}
      </div>

      <div role="status" className="min-h-5 text-sm text-primary-green">
        {successMessage}
      </div>

      <p className="text-center text-sm text-muted-foreground">
        Need another attempt?{' '}
        <Link
          href={uiRoutes.auth.signIn}
          className={appPrimaryTextLinkClassName}
        >
          Return to sign in
        </Link>
      </p>
    </div>
  );
}
