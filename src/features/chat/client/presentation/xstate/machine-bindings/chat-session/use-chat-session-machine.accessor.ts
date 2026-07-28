import 'client-only';

import { useSelector } from '@xstate/react';
import { useChatMachines } from '@/features/chat/client/presentation/xstate/machines-react-contexts/chat-shared-machines.react-context';
import {
  isChatSessionLoading,
  isChatSessionWaitingForFirstMessage,
  selectChatSessionChatMembers,
  selectChatSessionErrorMessage,
} from '@/features/chat/client/presentation/xstate/machines/chat-session/chat-session.selectors';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';

/**
 * Returns the chat-session machine accessor:
 * - selected UI state
 * - public event senders
 */
export function useChatSessionMachineAccessor() {
  const { chatSessionActorRef } = useChatMachines();

  const uiState = {
    chatMembers: useSelector(chatSessionActorRef, (snapshot) =>
      selectChatSessionChatMembers(snapshot.context),
    ),
    errorMessage: useSelector(chatSessionActorRef, (snapshot) =>
      selectChatSessionErrorMessage(snapshot.context),
    ),
    isLoading: useSelector(chatSessionActorRef, (snapshot) =>
      isChatSessionLoading(snapshot.value),
    ),
    isWaitingForFirstMessage: useSelector(chatSessionActorRef, (snapshot) =>
      isChatSessionWaitingForFirstMessage(snapshot.value),
    ),
  };

  const eventSenders = {
    startPendingChat: (chatMembers: Array<ChatUserSummary>) =>
      chatSessionActorRef.send({
        type: 'chatSession.startPendingChat',
        chatMembers,
      }),
    sendFirstMessage: (firstMessageContent: string) =>
      chatSessionActorRef.send({
        type: 'chatSession.sendFirstMessage',
        firstMessageContent,
      }),
    selectChat: (params: {
      chatId: string;
      chatMembers: Array<ChatUserSummary>;
    }) =>
      chatSessionActorRef.send({
        type: 'chatSession.selectChat',
        chatId: params.chatId,
        chatMembers: params.chatMembers,
      }),
    reset: () =>
      chatSessionActorRef.send({
        type: 'chatSession.reset',
      }),
  };

  return { uiState, eventSenders };
}
