import 'client-only';

import { useState, type SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthCoordinator } from '@/features/auth/client/presentation/xstate/machine-coordinators/use-auth.coordinator';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { signInFormFields } from './sign-in-form-fields';

/**
 * Owns the submit orchestration and route transitions for the sign-in form.
 */
export function useSignInForm(params: { initialErrorMessage: string | null }): {
  errorMessage: string | null;
  isLoading: boolean;
  handleSubmit: (event: SyntheticEvent<HTMLFormElement, SubmitEvent>) => void;
} {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(
    params.initialErrorMessage,
  );
  const authCoordinator = useAuthCoordinator({
    onSignedIn: () => {
      router.replace(uiRoutes.home);
    },
    onConfirmEmailRequired: () => {
      router.replace(uiRoutes.auth.confirmEmail);
    },
    onSignInFailed: (message) => {
      setErrorMessage(message);
    },
  });

  return {
    errorMessage,
    isLoading: authCoordinator.uiState.isSigningIn,
    handleSubmit: (event) => {
      event.preventDefault();

      if (authCoordinator.uiState.isSigningIn) {
        return;
      }

      setErrorMessage(null);
      const formData = new FormData(event.currentTarget);
      const emailValue = formData.get(signInFormFields.email);
      const passwordValue = formData.get(signInFormFields.password);

      authCoordinator.eventSenders.submitSignIn(
        typeof emailValue === 'string' ? emailValue : '',
        typeof passwordValue === 'string' ? passwordValue : '',
      );
    },
  };
}
