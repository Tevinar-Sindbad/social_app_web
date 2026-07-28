import 'client-only';

import type { ChatListContext } from './chat-list.context';

/**
 * Returns the current chat array.
 */
export function selectChatList(context: ChatListContext) {
  return context.chats;
}

/**
 * Returns the current chat-list error message, if any.
 */
export function selectChatListErrorMessage(context: ChatListContext) {
  return context.errorMessage;
}

/**
 * Returns whether one more chat-list slice can be loaded.
 */
export function selectChatListHasMore(context: ChatListContext): boolean {
  return context.nextCursor !== null;
}

/**
 * Returns whether the chat-list machine is currently loading one slice.
 */
export function isChatListLoading(stateValue: unknown): boolean {
  return stateValue === 'loading';
}
