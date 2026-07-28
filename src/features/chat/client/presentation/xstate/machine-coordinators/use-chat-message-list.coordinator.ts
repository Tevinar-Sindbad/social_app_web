import 'client-only';

import { useChatMessageListMachineAccessor } from '../machine-bindings/chat-message-list/use-chat-message-list-machine.accessor';
import { useOnChatMessageListChatMessageSent } from '../machine-bindings/chat-message-list/use-chat-message-list-machine.emitted-events';
import { useChatListMachineAccessor } from '../machine-bindings/chat-list/use-chat-list-machine.accessor';

/**
 * Owns coordination between the mounted message-list actor and the shared
 * chat-list actor.
 */
export function useChatMessageListCoordinator(
  params?: Readonly<{
    onChatMessageSent?: () => void;
  }>,
) {
  const chatListMachineActor = useChatListMachineAccessor();

  useOnChatMessageListChatMessageSent((event) => {
    chatListMachineActor.eventSenders.upsertChat(event.result.chat);
    params?.onChatMessageSent?.();
  });

  return useChatMessageListMachineAccessor();
}
