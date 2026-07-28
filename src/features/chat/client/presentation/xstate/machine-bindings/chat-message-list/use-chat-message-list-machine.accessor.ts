import 'client-only';

import { useSelector } from '@xstate/react';
import { useChatMessageListMachine } from '@/features/chat/client/presentation/xstate/machines-react-contexts/chat-message-list.react-context';
import {
  isChatMessageListLoading,
  isChatMessageListSending,
  selectChatMessageListErrorMessage,
  selectChatMessageListHasMore,
  selectChatMessageListMessages,
} from '@/features/chat/client/presentation/xstate/machines/chat-message-list/chat-message-list.selectors';

/**
 * Returns the chat-message-list machine accessor:
 * - selected UI state
 * - public event senders
 */
export function useChatMessageListMachineAccessor() {
  const chatMessageListActorRef = useChatMessageListMachine();

  const uiState = {
    messages: useSelector(chatMessageListActorRef, (snapshot) =>
      selectChatMessageListMessages(snapshot.context),
    ),
    errorMessage: useSelector(chatMessageListActorRef, (snapshot) =>
      selectChatMessageListErrorMessage(snapshot.context),
    ),
    hasMore: useSelector(chatMessageListActorRef, (snapshot) =>
      selectChatMessageListHasMore(snapshot.context),
    ),
    isLoading: useSelector(chatMessageListActorRef, (snapshot) =>
      isChatMessageListLoading(snapshot.value),
    ),
    isSending: useSelector(chatMessageListActorRef, (snapshot) =>
      isChatMessageListSending(snapshot.value),
    ),
  };

  const eventSenders = {
    loadNextSlice: () =>
      chatMessageListActorRef.send({
        type: 'chatMessageList.loadNextSlice',
      }),
    sendMessage: (content: string) =>
      chatMessageListActorRef.send({
        type: 'chatMessageList.sendMessage',
        content,
      }),
  };

  return { uiState, eventSenders };
}
