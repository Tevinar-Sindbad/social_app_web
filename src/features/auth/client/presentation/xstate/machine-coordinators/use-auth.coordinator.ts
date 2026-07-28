import 'client-only';

import { useAuthMachineAccessor } from '../machine-bindings/auth/use-auth-machine.accessor';
import {
  useOnAuthConfirmEmailRequired,
  useOnAuthConfirmationEmailResent,
  useOnAuthResendConfirmationEmailFailed,
  useOnAuthSignInFailed,
  useOnAuthSignUpFailed,
  useOnAuthSignedIn,
} from '../machine-bindings/auth/use-auth-machine.emitted-events';

/**
 * Exposes auth machine state and public events. When callbacks are provided,
 * this coordinator also reacts to emitted auth workflow events.
 */
export function useAuthCoordinator(
  params?: Readonly<{
    onSignedIn?: () => void;
    onConfirmEmailRequired?: () => void;
    onConfirmationEmailResent?: () => void;
    onSignInFailed?: (message: string) => void;
    onSignUpFailed?: (message: string) => void;
    onResendConfirmationEmailFailed?: (message: string) => void;
  }>,
) {
  const auth = useAuthMachineAccessor();

  useOnAuthSignedIn(() => {
    params?.onSignedIn?.();
  });

  useOnAuthConfirmEmailRequired(() => {
    params?.onConfirmEmailRequired?.();
  });

  useOnAuthConfirmationEmailResent(() => {
    params?.onConfirmationEmailResent?.();
  });

  useOnAuthSignInFailed((event) => {
    params?.onSignInFailed?.(event.message);
  });

  useOnAuthSignUpFailed((event) => {
    params?.onSignUpFailed?.(event.message);
  });

  useOnAuthResendConfirmationEmailFailed((event) => {
    params?.onResendConfirmationEmailFailed?.(event.message);
  });

  return auth;
}
