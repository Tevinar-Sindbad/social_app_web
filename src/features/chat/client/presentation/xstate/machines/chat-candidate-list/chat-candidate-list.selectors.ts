import 'client-only';
import { ChatCandidateListContext } from './chat-candidate-list.context';

/**
 * Returns the currently accumulated candidate array.
 */
export function selectChatCandidates(context: ChatCandidateListContext) {
  return context.candidates;
}

/**
 * Returns the latest candidate-list error message, if any.
 */
export function selectChatCandidateListErrorMessage(
  context: ChatCandidateListContext,
) {
  return context.errorMessage;
}

/**
 * Returns whether the first candidate slice has already been requested.
 */
export function selectChatCandidateListHasLoadedInitialSlice(
  context: ChatCandidateListContext,
) {
  return context.hasLoadedInitialSlice;
}

/**
 * Returns whether one more candidate slice can be loaded.
 */
export function selectChatCandidateListHasMore(
  context: ChatCandidateListContext,
): boolean {
  return context.nextCursor !== null;
}

/**
 * Returns whether the chat-candidates machine is currently loading one slice.
 */
export function isChatCandidateListLoading(stateValue: unknown): boolean {
  return stateValue === 'loading';
}
