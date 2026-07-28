'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useActorRef } from '@xstate/react';
import type { ActorRefFrom } from 'xstate';
import { clientContainer } from '@/shell/client/dependencies/init-dependencies';
import {
  CREATE_PROFILE_NAME_MACHINE,
  type CreateProfileNameMachine,
} from '@/features/profile/client/presentation/xstate/machines/create-profile-name/create-profile-name.machine';

type CreateProfileNameActorRef = ActorRefFrom<
  ReturnType<CreateProfileNameMachine>
>;

type ProfileOnboardingActorRefs = Readonly<{
  createProfileNameActorRef: CreateProfileNameActorRef;
}>;

const ProfileOnboardingReactContext =
  createContext<ProfileOnboardingActorRefs | null>(null);

/**
 * Creates the mounted profile-onboarding machine actors for the onboarding
 * subtree and exposes them through React context.
 */
export function ProfileOnboardingProvider(props: {
  readonly children: ReactNode;
}) {
  const createProfileNameMachine = useMemo(
    () =>
      clientContainer.resolve<CreateProfileNameMachine>(
        CREATE_PROFILE_NAME_MACHINE,
      )(),
    [],
  );
  const createProfileNameActorRef = useActorRef(createProfileNameMachine);

  const actorRefs: ProfileOnboardingActorRefs = {
    createProfileNameActorRef,
  };

  return (
    <ProfileOnboardingReactContext.Provider value={actorRefs}>
      {props.children}
    </ProfileOnboardingReactContext.Provider>
  );
}

/**
 * Reads the profile-onboarding actor refs from the nearest provider.
 */
export function useProfileOnboardingMachines() {
  const context = useContext(ProfileOnboardingReactContext);

  if (context === null) {
    throw new Error(
      'useProfileOnboardingMachines must be used within <ProfileOnboardingProvider>.',
    );
  }

  return context;
}
