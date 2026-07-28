import 'client-only';

import { useEffect, useEffectEvent } from 'react';
import { useProfileOnboardingMachines } from '../../machines-react-contexts/profile-onboarding.react-context';
import type { CreateProfileNameCreated } from '../../machines/create-profile-name/create-profile-name.emitted-events';

/**
 * Subscribes to the create-profile-name machine emitted event fired after the
 * profile name was successfully created.
 */
export function useOnCreateProfileNameCreated(
  listener: (event: CreateProfileNameCreated) => void,
) {
  const { createProfileNameActorRef } = useProfileOnboardingMachines();
  const handleCreated = useEffectEvent(listener);

  useEffect(() => {
    const subscription = createProfileNameActorRef.on(
      'createProfileName.profileCreated',
      handleCreated,
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [createProfileNameActorRef]);
}
