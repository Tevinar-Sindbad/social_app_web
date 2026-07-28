import 'client-only';

import { useEffect, useEffectEvent } from 'react';
import { useAuthMachines } from '../../machines-react-contexts/auth.react-context';
import type {
  AuthConfirmEmailRequired,
  AuthConfirmationEmailResent,
  AuthResendConfirmationEmailFailed,
  AuthSignInFailed,
  AuthSignUpFailed,
  AuthSignedIn,
} from '../../machines/auth/auth.emitted-events';

/**
 * Subscribes to the auth machine emitted event fired after one auth flow
 * succeeded and yielded an authenticated session.
 */
export function useOnAuthSignedIn(listener: (event: AuthSignedIn) => void) {
  const authActorRef = useAuthMachines();
  const handleSignedIn = useEffectEvent(listener);

  useEffect(() => {
    const subscription = authActorRef.on('auth.signedIn', handleSignedIn);

    return () => {
      subscription.unsubscribe();
    };
  }, [authActorRef]);
}

/**
 * Subscribes to the auth machine emitted event fired after the workflow
 * reached the email-confirmation-required state.
 */
export function useOnAuthConfirmEmailRequired(
  listener: (event: AuthConfirmEmailRequired) => void,
) {
  const authActorRef = useAuthMachines();
  const handleConfirmEmailRequired = useEffectEvent(listener);

  useEffect(() => {
    const subscription = authActorRef.on(
      'auth.confirmEmailRequired',
      handleConfirmEmailRequired,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [authActorRef]);
}

/**
 * Subscribes to the auth machine emitted event fired after the confirmation
 * email resend request succeeded.
 */
export function useOnAuthConfirmationEmailResent(
  listener: (event: AuthConfirmationEmailResent) => void,
) {
  const authActorRef = useAuthMachines();
  const handleConfirmationEmailResent = useEffectEvent(listener);

  useEffect(() => {
    const subscription = authActorRef.on(
      'auth.confirmationEmailResent',
      handleConfirmationEmailResent,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [authActorRef]);
}

/**
 * Subscribes to the auth machine emitted event fired after sign-in failed.
 */
export function useOnAuthSignInFailed(
  listener: (event: AuthSignInFailed) => void,
) {
  const authActorRef = useAuthMachines();
  const handleSignInFailed = useEffectEvent(listener);

  useEffect(() => {
    const subscription = authActorRef.on(
      'auth.signInFailed',
      handleSignInFailed,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [authActorRef]);
}

/**
 * Subscribes to the auth machine emitted event fired after sign-up failed.
 */
export function useOnAuthSignUpFailed(
  listener: (event: AuthSignUpFailed) => void,
) {
  const authActorRef = useAuthMachines();
  const handleSignUpFailed = useEffectEvent(listener);

  useEffect(() => {
    const subscription = authActorRef.on(
      'auth.signUpFailed',
      handleSignUpFailed,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [authActorRef]);
}

/**
 * Subscribes to the auth machine emitted event fired after resend-confirmation
 * failed.
 */
export function useOnAuthResendConfirmationEmailFailed(
  listener: (event: AuthResendConfirmationEmailFailed) => void,
) {
  const authActorRef = useAuthMachines();
  const handleResendConfirmationEmailFailed = useEffectEvent(listener);

  useEffect(() => {
    const subscription = authActorRef.on(
      'auth.resendConfirmationEmailFailed',
      handleResendConfirmationEmailFailed,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [authActorRef]);
}
