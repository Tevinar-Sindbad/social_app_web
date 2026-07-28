import { useSelector } from '@xstate/react';
import 'client-only';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import { useChatMachines } from '../../machines-react-contexts/chat-shared-machines.react-context';
import {
  selectChatList,
  selectChatListErrorMessage,
  selectChatListHasMore,
  isChatListLoading,
} from '../../machines/chat-list/chat-list.selectors';

/**
 * Returns the chat-list machine accessor:
 * - selected UI state
 * - public event senders
 */
export function useChatListMachineAccessor() {
  const { chatListActorRef } = useChatMachines();

  const uiState = {
    chats: useSelector(chatListActorRef, (snapshot) =>
      selectChatList(snapshot.context),
    ),
    errorMessage: useSelector(chatListActorRef, (snapshot) =>
      selectChatListErrorMessage(snapshot.context),
    ),
    hasMore: useSelector(chatListActorRef, (snapshot) =>
      selectChatListHasMore(snapshot.context),
    ),
    isLoading: useSelector(chatListActorRef, (snapshot) =>
      isChatListLoading(snapshot.value),
    ),
  };

  const eventSenders = {
    loadNextSlice: () =>
      chatListActorRef.send({
        type: 'chatList.loadNextSlice',
      }),
    upsertChat: (chat: Chat) =>
      chatListActorRef.send({
        type: 'chatList.upsertChat',
        chat,
      }),
  };

  return { uiState, eventSenders };
}
