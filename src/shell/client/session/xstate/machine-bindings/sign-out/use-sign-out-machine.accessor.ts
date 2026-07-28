import 'client-only';

import { useSelector } from '@xstate/react';
import { useSignOutMachines } from '../../machines-react-contexts/sign-out.react-context';
import {
  isSignOutLoading,
  selectSignOutErrorMessage,
} from '../../machines/sign-out/sign-out.selectors';

/**
 * Returns the sign-out machine accessor:
 * - selected UI state
 * - public event senders
 */
export function useSignOutMachineAccessor() {
  const { signOutActorRef } = useSignOutMachines();

  const uiState = {
    errorMessage: useSelector(signOutActorRef, (snapshot) =>
      selectSignOutErrorMessage(snapshot.context),
    ),
    isLoading: useSelector(signOutActorRef, (snapshot) =>
      isSignOutLoading(snapshot.value as string),
    ),
  };

  const eventSenders = {
    submitSignOut: () =>
      signOutActorRef.send({
        type: 'signOut.submit',
      }),
  };

  return {
    uiState,
    eventSenders,
  };
}
