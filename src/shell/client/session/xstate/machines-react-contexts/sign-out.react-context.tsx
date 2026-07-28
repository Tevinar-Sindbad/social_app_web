'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useActorRef } from '@xstate/react';
import type { ActorRefFrom } from 'xstate';
import { clientContainer } from '@/shell/client/dependencies/init-dependencies';
import {
  CREATE_SIGN_OUT_MACHINE,
  type CreateSignOutMachine,
} from '@/shell/client/session/xstate/machines/sign-out/sign-out.machine';

type SignOutActorRef = ActorRefFrom<ReturnType<CreateSignOutMachine>>;

type SignOutActorRefs = Readonly<{
  signOutActorRef: SignOutActorRef;
}>;

const SignOutReactContext = createContext<SignOutActorRefs | null>(null);

/**
 * Creates the mounted sign-out machine actor for the protected-shell subtree
 * and exposes it through React context.
 */
export function SignOutProvider(props: { readonly children: ReactNode }) {
  const signOutMachine = useMemo(
    () =>
      clientContainer.resolve<CreateSignOutMachine>(CREATE_SIGN_OUT_MACHINE)(),
    [],
  );
  const signOutActorRef = useActorRef(signOutMachine);

  const actorRefs: SignOutActorRefs = {
    signOutActorRef,
  };

  return (
    <SignOutReactContext.Provider value={actorRefs}>
      {props.children}
    </SignOutReactContext.Provider>
  );
}

/**
 * Reads the sign-out machine actor ref from the nearest provider.
 */
export function useSignOutMachines() {
  const context = useContext(SignOutReactContext);

  if (context === null) {
    throw new Error(
      'useSignOutMachines must be used within <SignOutProvider>.',
    );
  }

  return context;
}
