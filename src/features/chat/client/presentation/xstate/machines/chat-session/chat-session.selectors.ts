import 'client-only';

import type { ChatSessionContext } from './chat-session.context';

/**
 * Returns the current session members.
 */
export function selectChatSessionChatMembers(context: ChatSessionContext) {
  return context.chatMembers;
}

/**
 * Returns the session failure message, if any.
 */
export function selectChatSessionErrorMessage(context: ChatSessionContext) {
  return context.errorMessage;
}

/**
 * Returns whether the chat-session machine is currently resolving or creating
 * one chat.
 */
export function isChatSessionLoading(stateValue: unknown): boolean {
  return stateValue === 'findingExistingChat' || stateValue === 'creatingChat';
}

/**
 * Returns whether the chat-session machine is waiting for the first message
 * before creating one new chat.
 */
export function isChatSessionWaitingForFirstMessage(stateValue: unknown) {
  return stateValue === 'waitingForFirstMessage';
}
