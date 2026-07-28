import 'client-only';

import { useEffect, useEffectEvent } from 'react';
import { useSignOutMachines } from '../../machines-react-contexts/sign-out.react-context';
import type { SignOutSignedOut } from '../../machines/sign-out/sign-out.emitted-events';

/**
 * Subscribes to the sign-out machine emitted event fired after one sign-out
 * succeeded.
 */
export function useOnSignOutSignedOut(
  listener: (event: SignOutSignedOut) => void,
) {
  const { signOutActorRef } = useSignOutMachines();
  const handleSignedOut = useEffectEvent(listener);

  useEffect(() => {
    const subscription = signOutActorRef.on(
      'signOut.signedOut',
      handleSignedOut,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [signOutActorRef]);
}
