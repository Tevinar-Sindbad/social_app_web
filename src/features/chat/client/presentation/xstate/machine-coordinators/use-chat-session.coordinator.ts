import 'client-only';

import type { ChatSessionChatResolved } from '@/features/chat/client/presentation/xstate/machines/chat-session/chat-session.emitted-events';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import { useChatListMachineAccessor } from '../machine-bindings/chat-list/use-chat-list-machine.accessor';
import { useChatSessionMachineAccessor } from '../machine-bindings/chat-session/use-chat-session-machine.accessor';
import { useOnChatSessionChatResolved } from '../machine-bindings/chat-session/use-chat-session-machine.emitted-events';

/**
 * Exposes chat-session machine state and owns workflows driven by
 * `chatSession.chatResolved`.
 */
export function useChatSessionCoordinator(
  params?: Readonly<{
    onChatResolved?: (event: ChatSessionChatResolved) => void;
    onCreateChatFlowCompleted?: () => void;
  }>,
) {
  const chatList = useChatListMachineAccessor();
  const chatSession = useChatSessionMachineAccessor();

  useOnChatSessionChatResolved((event) => {
    chatList.eventSenders.upsertChat(event.chat);
    params?.onChatResolved?.(event);

    if (event.createdChatMessage !== null) {
      params?.onCreateChatFlowCompleted?.();
    }
  });

  return {
    uiState: chatSession.uiState,
    eventSenders: {
      startPendingChat: (chatMembers: Array<ChatUserSummary>) => {
        chatSession.eventSenders.startPendingChat(chatMembers);
      },
      sendFirstMessage: (firstMessageContent: string) => {
        if (!chatSession.uiState.isWaitingForFirstMessage) {
          return;
        }

        chatSession.eventSenders.sendFirstMessage(firstMessageContent);
      },
      selectChat: (chat: Chat) => {
        chatSession.eventSenders.selectChat({
          chatId: chat.id,
          chatMembers: chat.members,
        });
      },
      reset: chatSession.eventSenders.reset,
    },
  };
}
