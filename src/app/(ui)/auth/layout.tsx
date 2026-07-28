import type { ReactNode } from 'react';
import { AuthProvider } from '@/features/auth/client/presentation/xstate/machines-react-contexts/auth.react-context';

/**
 * Mounts one shared auth machine actor for the whole public auth subtree.
 */
export default function AuthLayout(props: { readonly children: ReactNode }) {
  return <AuthProvider>{props.children}</AuthProvider>;
}
