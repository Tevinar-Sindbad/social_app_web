import 'client-only';

import { useChatListCoordinator } from '@/features/chat/client/presentation/xstate/machine-coordinators/use-chat-list.coordinator';

/**
 * Owns chat-list panel state derived from the shared chat-list coordinator.
 */
export function useChatListPanel(effectiveSelectedChatId: string | null) {
  const chatListCoordinator = useChatListCoordinator();

  return {
    state: {
      chats: chatListCoordinator.uiState.chats,
      errorMessage: chatListCoordinator.uiState.errorMessage,
      isLoading: chatListCoordinator.uiState.isLoading,
      hasMore: chatListCoordinator.uiState.hasMore,
      selectedChat:
        effectiveSelectedChatId === null
          ? null
          : (chatListCoordinator.uiState.chats.find(
              (chat) => chat.id === effectiveSelectedChatId,
            ) ?? null),
    },
    eventHandlers: {
      loadMoreChats: chatListCoordinator.eventSenders.loadNextSlice,
    },
  };
}

export type ChatListPanelHook = ReturnType<typeof useChatListPanel>;
