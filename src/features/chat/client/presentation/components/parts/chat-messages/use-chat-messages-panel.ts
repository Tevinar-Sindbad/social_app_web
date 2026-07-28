import 'client-only';

import { useState } from 'react';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import type { ChatUserSummaryDto } from '@/features/chat/neutral/dto/common/chat-user-summary-dto';
import type { SeededChatMessageList } from '@/features/chat/client/presentation/components/boundaries/use-chat-workspace';
import { useChatMessageListCoordinator } from '@/features/chat/client/presentation/xstate/machine-coordinators/use-chat-message-list.coordinator';
import { useChatListPanel } from '@/features/chat/client/presentation/components/parts/chats/use-chat-list-panel';

type UseChatMessagesPanelParams = Readonly<{
  currentUserDto: ChatUserSummaryDto;
  effectiveSelectedChatId: string | null;
  isPendingChatOpen: boolean;
  seededSelectedChatMessageList: SeededChatMessageList | null;
  pendingChatMembers: Array<ChatUserSummary>;
}>;

/**
 * Owns chat-message panel derivations shared by the resolved-chat and pending
 * create-chat branches.
 */
export function useChatMessagesPanel(params: UseChatMessagesPanelParams) {
  const chatListPanel = useChatListPanel(params.effectiveSelectedChatId);
  const readChatTitle = (members: Array<ChatUserSummary>): string | null => {
    const chatTitle = members
      .filter((member) => member.id !== params.currentUserDto.id)
      .toSorted((a, b) => a.name.localeCompare(b.name))
      .map((member) => member.name)
      .join(', ');

    return chatTitle.length === 0 ? null : chatTitle;
  };

  /**
   * Returns temporary seeded data only when it still belongs to the currently
   * selected chat. Temporary seeded data is valid only for the exact chat it
   * was created for.
   */
  const readSeededChatMessageList = (): SeededChatMessageList | null => {
    if (params.effectiveSelectedChatId === null) {
      return null;
    }

    return params.seededSelectedChatMessageList?.chatId ===
      params.effectiveSelectedChatId
      ? params.seededSelectedChatMessageList
      : null;
  };

  const seededChatMessageList = readSeededChatMessageList();

  /**
   * Resolves the members for the selected chat currently shown by the panel.
   * It prefers the real selected chat members and falls back to pending
   * chat-session members only while the temporary seeded selected chat is still
   * active.
   */
  const readEffectiveSelectedChatMembers = () => {
    if (chatListPanel.state.selectedChat !== null) {
      return chatListPanel.state.selectedChat.members;
    }

    return seededChatMessageList === null ? [] : params.pendingChatMembers;
  };

  /**
   * Resolves the title for the selected chat currently shown by the panel.
   * It uses the real selected chat title when available and falls back to the
   * pending chat-session members while a create-chat flow is still pending or
   * seeded.
   */
  const readEffectiveSelectedChatTitle = (): string => {
    if (chatListPanel.state.selectedChat !== null) {
      return readChatTitle(chatListPanel.state.selectedChat.members) ?? 'Chat';
    }

    if (seededChatMessageList !== null || params.isPendingChatOpen) {
      return readChatTitle(params.pendingChatMembers) ?? 'New chat';
    }

    return 'Chat';
  };

  const effectiveSelectedChatMembers = readEffectiveSelectedChatMembers();
  const effectiveSelectedChatTitle = readEffectiveSelectedChatTitle();

  return {
    state: {
      seededChatMessageList,
      effectiveSelectedChatMembers,
      effectiveSelectedChatTitle,
    },
  };
}

/**
 * Owns the mounted resolved chat-message-list workflow state inside the
 * provider-backed resolved chat subtree.
 */
export function useActivatedChatMessageList() {
  const [draftMessage, setDraftMessage] = useState('');
  const chatMessageListCoordinator = useChatMessageListCoordinator({
    onChatMessageSent: () => {
      setDraftMessage('');
    },
  });

  return {
    state: {
      draftMessage,
      messages: chatMessageListCoordinator.uiState.messages,
      errorMessage: chatMessageListCoordinator.uiState.errorMessage,
      isLoading: chatMessageListCoordinator.uiState.isLoading,
      isSending: chatMessageListCoordinator.uiState.isSending,
      hasMore: chatMessageListCoordinator.uiState.hasMore,
    },
    eventHandlers: {
      setDraftMessage,
      loadOlderMessages: chatMessageListCoordinator.eventSenders.loadNextSlice,
      sendMessage: () => {
        const content = draftMessage.trim();

        if (content.length === 0) {
          return;
        }

        chatMessageListCoordinator.eventSenders.sendMessage(content);
      },
    },
  };
}
