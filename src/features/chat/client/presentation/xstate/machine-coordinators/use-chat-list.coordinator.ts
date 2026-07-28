import 'client-only';

import { useChatListMachineAccessor } from '../machine-bindings/chat-list/use-chat-list-machine.accessor';

/**
 * Exposes chat-list machine state and public events through the coordinator
 * layer used by chat presentation hooks.
 */
export function useChatListCoordinator() {
  return useChatListMachineAccessor();
}
