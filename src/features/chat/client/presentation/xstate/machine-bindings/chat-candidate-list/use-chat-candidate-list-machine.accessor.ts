import 'client-only';

import { useSelector } from '@xstate/react';
import { useChatMachines } from '@/features/chat/client/presentation/xstate/machines-react-contexts/chat-shared-machines.react-context';
import {
  isChatCandidateListLoading,
  selectChatCandidates,
  selectChatCandidateListErrorMessage,
  selectChatCandidateListHasLoadedInitialSlice,
  selectChatCandidateListHasMore,
} from '@/features/chat/client/presentation/xstate/machines/chat-candidate-list/chat-candidate-list.selectors';

/**
 * Returns the chat-candidates machine accessor:
 * - selected UI state
 * - public event senders
 */
export function useChatCandidateListMachineAccessor() {
  const { chatCandidatesActorRef } = useChatMachines();

  const uiState = {
    candidates: useSelector(chatCandidatesActorRef, (snapshot) =>
      selectChatCandidates(snapshot.context),
    ),
    errorMessage: useSelector(chatCandidatesActorRef, (snapshot) =>
      selectChatCandidateListErrorMessage(snapshot.context),
    ),
    hasLoadedInitialSlice: useSelector(chatCandidatesActorRef, (snapshot) =>
      selectChatCandidateListHasLoadedInitialSlice(snapshot.context),
    ),
    hasMore: useSelector(chatCandidatesActorRef, (snapshot) =>
      selectChatCandidateListHasMore(snapshot.context),
    ),
    isLoading: useSelector(chatCandidatesActorRef, (snapshot) =>
      isChatCandidateListLoading(snapshot.value),
    ),
  };

  const eventSenders = {
    loadNextSlice: () => {
      chatCandidatesActorRef.send({ type: 'chatCandidateList.loadNextSlice' });
    },
  };

  return { uiState, eventSenders };
}
