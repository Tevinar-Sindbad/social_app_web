import 'client-only';

import type { ChatMessageListContext } from './chat-message-list.context';

/**
 * Returns the current messages exposed by the chat-message-list machine.
 */
export function selectChatMessageListMessages(context: ChatMessageListContext) {
  return context.messages;
}

/**
 * Returns the current user-facing error message, if any.
 */
export function selectChatMessageListErrorMessage(
  context: ChatMessageListContext,
) {
  return context.errorMessage;
}

/**
 * Returns whether one more older message slice can be loaded.
 */
export function selectChatMessageListHasMore(
  context: ChatMessageListContext,
): boolean {
  return context.nextCursor !== null;
}

/**
 * Returns whether the current message list is loading messages.
 */
export function isChatMessageListLoading(stateValue: unknown): boolean {
  if (typeof stateValue !== 'object' || stateValue === null) {
    return false;
  }

  const paginationState = (stateValue as Record<string, unknown>).pagination;

  return (
    paginationState === 'loadingInitialSlice' ||
    paginationState === 'loadingNextSlice'
  );
}

/**
 * Returns whether the current message list is sending one message.
 */
export function isChatMessageListSending(stateValue: unknown): boolean {
  if (typeof stateValue !== 'object' || stateValue === null) {
    return false;
  }

  return (stateValue as Record<string, unknown>).messageCreation === 'sending';
}
