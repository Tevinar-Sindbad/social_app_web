import 'client-only';

import { useEffect, useEffectEvent, useState } from 'react';
import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';
import { useChatCandidateListCoordinator } from '@/features/chat/client/presentation/xstate/machine-coordinators/use-chat-candidate-list.coordinator';

type UseSelectCandidatesPanelParams = Readonly<{
  currentUserId: string;
  isStartPendingChatLoading: boolean;
  onStartPendingChat: (chatMembers: Array<ChatUserSummary>) => void;
}>;

/**
 * Owns create-chat candidate workflow state for the mounted select-candidates
 * panel.
 */
export function useSelectCandidatesPanel(
  params: UseSelectCandidatesPanelParams,
) {
  const [selectedCandidateIds, setSelectedCandidateIds] = useState<
    Array<string>
  >([]);

  const chatCandidateListCoordinator = useChatCandidateListCoordinator();

  const candidates = chatCandidateListCoordinator.uiState.candidates;

  const selectedCandidateIdsSet = new Set(selectedCandidateIds);

  const selectedCandidates = selectedCandidateIds.flatMap(
    (selectedCandidateId) => {
      const candidate = candidates.find(
        (candidate) => candidate.id === selectedCandidateId,
      );
      return candidate === undefined ? [] : [candidate];
    },
  );
  const visibleCandidates = candidates.filter(
    (candidate) => candidate.id !== params.currentUserId,
  );

  const canStartPendingChat =
    selectedCandidates.length > 0 && !params.isStartPendingChatLoading;

  const loadInitialCandidateSlice = useEffectEvent(() => {
    chatCandidateListCoordinator.eventSenders.loadNextSlice();
  });

  useEffect(() => {
    if (
      chatCandidateListCoordinator.uiState.hasLoadedInitialSlice ||
      chatCandidateListCoordinator.uiState.isLoading
    ) {
      return;
    }

    loadInitialCandidateSlice();
  }, [
    chatCandidateListCoordinator.uiState.hasLoadedInitialSlice,
    chatCandidateListCoordinator.uiState.isLoading,
  ]);

  return {
    state: {
      selectedCandidates,
      selectedCandidateLabel:
        selectedCandidates.length === 0
          ? 'Choose one or more people to start a chat.'
          : selectedCandidates.map((candidate) => candidate.name).join(', '),
      canStartPendingChat,
      visibleCandidates,
      errorMessage: chatCandidateListCoordinator.uiState.errorMessage,
      isLoading: chatCandidateListCoordinator.uiState.isLoading,
      hasMore: chatCandidateListCoordinator.uiState.hasMore,
      isCandidateSelected: (candidateId: string) =>
        selectedCandidateIdsSet.has(candidateId),
    },
    eventHandlers: {
      loadMoreCandidates:
        chatCandidateListCoordinator.eventSenders.loadNextSlice,
      toggleCandidate: (candidate: ChatUserSummary) =>
        setSelectedCandidateIds((selectedCandidateIds) =>
          selectedCandidateIds.includes(candidate.id)
            ? selectedCandidateIds.filter(
                (previousCandidateId) => previousCandidateId !== candidate.id,
              )
            : [...selectedCandidateIds, candidate.id],
        ),
      startPendingChat: () => {
        if (!canStartPendingChat) {
          return;
        }

        params.onStartPendingChat(selectedCandidates);
      },
    },
  };
}

export type SelectCandidatesPanelHook = ReturnType<
  typeof useSelectCandidatesPanel
>;
