import 'client-only';

import { useState } from 'react';
import { useAuthCoordinator } from '@/features/auth/client/presentation/xstate/machine-coordinators/use-auth.coordinator';

/**
 * Owns the resend-confirmation orchestration for the confirm-email panel.
 */
export function useConfirmEmailPanel(): {
  errorMessage: string | null;
  successMessage: string | null;
  canResend: boolean;
  isLoading: boolean;
  handleResend: () => void;
} {
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  const authCoordinator = useAuthCoordinator({
    onConfirmationEmailResent: () => {
      setErrorMessage(null);
      setSuccessMessage('Confirmation email sent again.');
    },
    onResendConfirmationEmailFailed: (message) => {
      setErrorMessage(message);
      setSuccessMessage(null);
    },
  });

  return {
    errorMessage,
    successMessage,
    canResend: authCoordinator.uiState.requestedEmail !== null,
    isLoading: authCoordinator.uiState.isResendingConfirmationEmail,
    handleResend: () => {
      const requestedEmail = authCoordinator.uiState.requestedEmail;

      if (requestedEmail === null) {
        return;
      }

      setErrorMessage(null);
      setSuccessMessage(null);
      authCoordinator.eventSenders.resendConfirmationEmail(requestedEmail);
    },
  };
}
