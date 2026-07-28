import 'client-only';

import { useSelector } from '@xstate/react';
import { useProfileOnboardingMachines } from '../../machines-react-contexts/profile-onboarding.react-context';
import {
  isCreateProfileNameLoading,
  selectCreateProfileNameErrorMessage,
} from '../../machines/create-profile-name/create-profile-name.selectors';

/**
 * Returns the create-profile-name machine accessor:
 * - selected UI state
 * - public event senders
 */
export function useCreateProfileNameMachineAccessor() {
  const { createProfileNameActorRef } = useProfileOnboardingMachines();

  const uiState = {
    errorMessage: useSelector(createProfileNameActorRef, (snapshot) =>
      selectCreateProfileNameErrorMessage(snapshot.context),
    ),
    isLoading: useSelector(createProfileNameActorRef, (snapshot) =>
      isCreateProfileNameLoading(snapshot.value),
    ),
  };

  const eventSenders = {
    submitCreateProfileName: (name: string) =>
      createProfileNameActorRef.send({
        type: 'createProfileName.submit',
        name,
      }),
  };

  return {
    uiState,
    eventSenders,
  };
}
