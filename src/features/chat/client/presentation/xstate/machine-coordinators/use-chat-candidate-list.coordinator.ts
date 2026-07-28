import 'client-only';

import { useChatCandidateListMachineAccessor } from '../machine-bindings/chat-candidate-list/use-chat-candidate-list-machine.accessor';

/**
 * Exposes chat-candidate-list machine state and public events through the
 * coordinator layer used by chat presentation hooks.
 */
export function useChatCandidateListCoordinator() {
  return useChatCandidateListMachineAccessor();
}
