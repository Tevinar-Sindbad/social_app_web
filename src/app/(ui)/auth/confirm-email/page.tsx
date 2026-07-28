import { appScreenShellClassName } from '@/core/neutral/ui/tailwind-class-names/surface.class-names';
import { ConfirmEmailPanel } from '@/features/auth/client/presentation/components/boundaries/confirm-email/confirm-email-panel';

/**
 * Public page shown while the shared auth flow is waiting for email
 * confirmation.
 */
export default function ConfirmEmailPage() {
  return (
    <main
      className={`${appScreenShellClassName} flex items-center justify-center`}
    >
      <ConfirmEmailPanel />
    </main>
  );
}
