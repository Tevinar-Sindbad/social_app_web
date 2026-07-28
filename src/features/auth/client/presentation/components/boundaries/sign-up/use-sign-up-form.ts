import 'client-only';

import { useState, type SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useAuthCoordinator } from '@/features/auth/client/presentation/xstate/machine-coordinators/use-auth.coordinator';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { signUpFormFields } from './sign-up-form-fields';

/**
 * Owns the submit orchestration and route transitions for the sign-up form.
 */
export function useSignUpForm(): {
  errorMessage: string | null;
  isLoading: boolean;
  handleSubmit: (event: SyntheticEvent<HTMLFormElement, SubmitEvent>) => void;
} {
  const router = useRouter();
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const authCoordinator = useAuthCoordinator({
    onSignedIn: () => {
      router.replace(uiRoutes.home);
    },
    onConfirmEmailRequired: () => {
      router.replace(uiRoutes.auth.confirmEmail);
    },
    onSignUpFailed: (message) => {
      setErrorMessage(message);
    },
  });

  return {
    errorMessage,
    isLoading: authCoordinator.uiState.isSigningUp,
    handleSubmit: (event) => {
      event.preventDefault();

      if (authCoordinator.uiState.isSigningUp) {
        return;
      }

      setErrorMessage(null);
      const formData = new FormData(event.currentTarget);
      const emailValue = formData.get(signUpFormFields.email);
      const passwordValue = formData.get(signUpFormFields.password);

      authCoordinator.eventSenders.submitSignUp(
        typeof emailValue === 'string' ? emailValue : '',
        typeof passwordValue === 'string' ? passwordValue : '',
      );
    },
  };
}
