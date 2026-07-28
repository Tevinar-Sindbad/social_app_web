import 'client-only';

import { useSelector } from '@xstate/react';
import {
  isAuthResendingConfirmationEmail,
  isAuthSigningIn,
  isAuthSigningUp,
  selectRequestedEmail,
} from '../../machines/auth/auth.selectors';
import { useAuthMachines } from '../../machines-react-contexts/auth.react-context';

/**
 * Returns the auth machine accessor:
 * - selected UI state
 * - public event senders
 */
export function useAuthMachineAccessor() {
  const authActorRef = useAuthMachines();

  const uiState = {
    requestedEmail: useSelector(authActorRef, (snapshot) =>
      selectRequestedEmail(snapshot.context),
    ),
    isSigningIn: useSelector(authActorRef, (snapshot) =>
      isAuthSigningIn(snapshot.value as string),
    ),
    isSigningUp: useSelector(authActorRef, (snapshot) =>
      isAuthSigningUp(snapshot.value as string),
    ),
    isResendingConfirmationEmail: useSelector(authActorRef, (snapshot) =>
      isAuthResendingConfirmationEmail(snapshot.value as string),
    ),
  };

  const eventSenders = {
    submitSignIn: (email: string, password: string) =>
      authActorRef.send({
        type: 'auth.submitSignIn',
        email,
        password,
      }),
    submitSignUp: (email: string, password: string) =>
      authActorRef.send({
        type: 'auth.submitSignUp',
        email,
        password,
      }),
    resendConfirmationEmail: (email: string) =>
      authActorRef.send({
        type: 'auth.resendConfirmationEmail',
        email,
      }),
  };

  return {
    uiState,
    eventSenders,
  };
}
