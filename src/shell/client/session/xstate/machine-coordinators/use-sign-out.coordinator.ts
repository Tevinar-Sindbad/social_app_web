import 'client-only';

import { useSignOutMachineAccessor } from '../machine-bindings/sign-out/use-sign-out-machine.accessor';
import { useOnSignOutSignedOut } from '../machine-bindings/sign-out/use-sign-out-machine.emitted-events';

/**
 * Exposes sign-out machine state and public events. When a callback is
 * provided, this coordinator also reacts to the emitted sign-out event.
 */
export function useSignOutCoordinator(
  params?: Readonly<{
    onSignedOut?: () => void;
  }>,
) {
  const signOut = useSignOutMachineAccessor();

  useOnSignOutSignedOut(() => {
    params?.onSignedOut?.();
  });

  return signOut;
}
