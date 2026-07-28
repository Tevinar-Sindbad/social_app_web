import 'client-only';

import type { SyntheticEvent } from 'react';
import { useRouter } from 'next/navigation';
import { useCreateProfileNameCoordinator } from '@/features/profile/client/presentation/xstate/machine-coordinators/use-create-profile-name.coordinator';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';
import { profileNameOnboardingFormFields } from './profile-name-onboarding-form-fields';

/**
 * Owns the local submit orchestration and route transition for the profile
 * onboarding form.
 */
export function useProfileNameOnboardingForm(): {
  errorMessage: string | null;
  isLoading: boolean;
  handleSubmit: (event: SyntheticEvent<HTMLFormElement, SubmitEvent>) => void;
} {
  const router = useRouter();
  const createProfileNameCoordinator = useCreateProfileNameCoordinator({
    onProfileCreated: () => {
      router.replace(uiRoutes.home);
    },
  });

  return {
    errorMessage: createProfileNameCoordinator.uiState.errorMessage,
    isLoading: createProfileNameCoordinator.uiState.isLoading,
    handleSubmit: (event) => {
      event.preventDefault();

      if (createProfileNameCoordinator.uiState.isLoading) {
        return;
      }

      const formData = new FormData(event.currentTarget);
      const nameValue = formData.get(profileNameOnboardingFormFields.name);

      createProfileNameCoordinator.eventSenders.submitCreateProfileName(
        typeof nameValue === 'string' ? nameValue : '',
      );
    },
  };
}
