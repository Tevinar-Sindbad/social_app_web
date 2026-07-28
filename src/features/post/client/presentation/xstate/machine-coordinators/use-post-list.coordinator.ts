import 'client-only';

import { usePostListMachineAccessor } from '../machine-bindings/post-list/use-post-list-machine.accessor';

/**
 * Exposes post-list machine state and public events through the coordinator
 * layer used by post presentation hooks.
 */
export function usePostListCoordinator() {
  return usePostListMachineAccessor();
}
