import 'client-only';

import { useParams, useRouter } from 'next/navigation';
import { useState } from 'react';
import type { ChatSessionChatResolved } from '@/features/chat/client/presentation/xstate/machines/chat-session/chat-session.emitted-events';
import { useChatSessionCoordinator } from '@/features/chat/client/presentation/xstate/machine-coordinators/use-chat-session.coordinator';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import { uiRoutes } from '@/shell/neutral/routes-contracts/ui-routes';

/**
 * Temporary seeded selected chat-message-list used during the create-chat
 * handoff before the mounted client message-list provider takes over.
 */
export type SeededChatMessageList = Readonly<{
  chatId: string;
  initialSlice: ChatMessageListSlice;
}>;

/**
 * Composes persistent chat workspace orchestration from route params, shared
 * chat-session workflow state, and temporary seeded state for newly created
 * chats.
 */
export function useChatWorkspace() {
  const router = useRouter();
  const { chatId } = useParams<{ chatId?: string }>();
  const selectedChatId = chatId ?? null;

  const [isCreateChatFlowOpen, setIsCreateChatFlowOpen] = useState(false);
  const [isPendingChatOpen, setIsPendingChatOpen] = useState(false);
  const [firstChatMessageDraft, setFirstChatMessageDraft] = useState('');
  const [
    storedSelectedChatMessageListSeed,
    setStoredSelectedChatMessageListSeed,
  ] = useState<SeededChatMessageList | null>(null);

  // if route is not ready yet, seed is active
  // if route is ready, seed is ignored
  const activeSelectedChatMessageListSeed =
    selectedChatId === null ? storedSelectedChatMessageListSeed : null;

  const effectiveSelectedChatId =
    selectedChatId ?? activeSelectedChatMessageListSeed?.chatId ?? null;

  const handleChatResolved = (event: ChatSessionChatResolved) => {
    if (event.createdChatMessage === null) {
      return;
    }

    setIsPendingChatOpen(false);
    setStoredSelectedChatMessageListSeed({
      chatId: event.chat.id,
      initialSlice: new ChatMessageListSlice({
        chatMessages: [event.createdChatMessage],
        nextCursor: null,
      }),
    });
  };

  const chatSessionCoordinator = useChatSessionCoordinator({
    onChatResolved: (event) => {
      handleChatResolved(event);
      router.push(uiRoutes.chat.byId(event.chat.id));
    },
    onCreateChatFlowCompleted: () => {
      setFirstChatMessageDraft('');
    },
  });

  const resetSession = () => {
    setFirstChatMessageDraft('');
    chatSessionCoordinator.eventSenders.reset();
  };

  const clearTransientWorkspaceState = () => {
    setIsCreateChatFlowOpen(false);
    setIsPendingChatOpen(false);
    setStoredSelectedChatMessageListSeed(null);
  };

  const openCreateChatFlow = () => {
    clearTransientWorkspaceState();
    resetSession();
    setIsCreateChatFlowOpen(true);
    router.push(uiRoutes.chat.workspace);
  };

  const closeCreateChatFlow = () => {
    clearTransientWorkspaceState();
    resetSession();
  };

  const closeSelectedChat = () => {
    clearTransientWorkspaceState();
    resetSession();
    router.push(uiRoutes.chat.workspace);
  };

  const isPendingChatLoading = chatSessionCoordinator.uiState.isLoading;

  const startPendingChatInSession = (chatMembers: Array<ChatUserSummary>) => {
    chatSessionCoordinator.eventSenders.startPendingChat(chatMembers);
  };

  const sendFirstMessage = () => {
    chatSessionCoordinator.eventSenders.sendFirstMessage(firstChatMessageDraft);
  };

  const startPendingChat = (chatMembers: Array<ChatUserSummary>) => {
    if (chatMembers.length === 0 || isPendingChatLoading) {
      return;
    }

    startPendingChatInSession(chatMembers);
    setIsCreateChatFlowOpen(false);
    setIsPendingChatOpen(true);
  };

  const selectChat = (chat: Chat) => {
    clearTransientWorkspaceState();
    resetSession();
    chatSessionCoordinator.eventSenders.selectChat(chat);
    router.push(uiRoutes.chat.byId(chat.id));
  };

  return {
    state: {
      effectiveSelectedChatId,
      isCreateChatFlowOpen,
      isSelectedChatOpen: effectiveSelectedChatId !== null || isPendingChatOpen,
      isPendingChatOpen,
      selectedChatMessageListSeed: activeSelectedChatMessageListSeed,
      pendingChatMembers: chatSessionCoordinator.uiState.chatMembers,
      firstChatMessageDraft,
      pendingChatErrorMessage: chatSessionCoordinator.uiState.errorMessage,
      isPendingChatLoading,
      isWaitingForFirstMessage:
        chatSessionCoordinator.uiState.isWaitingForFirstMessage,
    },
    eventHandlers: {
      openCreateChatFlow,
      closeCreateChatFlow,
      closeSelectedChat,
      startPendingChat,
      selectChat,
      setFirstChatMessageDraft,
      sendFirstMessage,
    },
  };
}
