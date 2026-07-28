'use client';

import { createContext, useContext, useMemo, type ReactNode } from 'react';
import { useActorRef } from '@xstate/react';
import type { ActorRefFrom } from 'xstate';
import { clientContainer } from '@/shell/client/dependencies/init-dependencies';
import {
  CREATE_AUTH_MACHINE,
  type CreateAuthMachine,
} from '@/features/auth/client/presentation/xstate/machines/auth/auth.machine';

type AuthActorRef = ActorRefFrom<ReturnType<CreateAuthMachine>>;

const AuthReactContext = createContext<AuthActorRef | null>(null);

/**
 * Creates the mounted auth machine actor for the whole auth route subtree and
 * exposes it through React context.
 */
export function AuthProvider(props: { readonly children: ReactNode }) {
  const authMachine = useMemo(
    () => clientContainer.resolve<CreateAuthMachine>(CREATE_AUTH_MACHINE)(),
    [],
  );
  const authActorRef = useActorRef(authMachine);

  return (
    <AuthReactContext.Provider value={authActorRef}>
      {props.children}
    </AuthReactContext.Provider>
  );
}

/**
 * Reads the auth machine actor ref from the nearest provider.
 */
export function useAuthMachines() {
  const context = useContext(AuthReactContext);

  if (context === null) {
    throw new Error('useAuthMachines must be used within <AuthProvider>.');
  }

  return context;
}
