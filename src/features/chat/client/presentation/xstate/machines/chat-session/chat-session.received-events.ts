import 'client-only';

import type { ChatUserSummary } from '@/features/chat/neutral/domain/entities/chat-user-summary';

/**
 * Events handled by the chat-session controller.
 */
export type ChatSessionStartPendingChatRequested = Readonly<{
  type: 'chatSession.startPendingChat';
  chatMembers: Array<ChatUserSummary>;
}>;

export type ChatSessionSendFirstMessageRequested = Readonly<{
  type: 'chatSession.sendFirstMessage';
  firstMessageContent: string;
}>;

export type ChatSessionSelectChatRequested = Readonly<{
  type: 'chatSession.selectChat';
  chatId: string;
  chatMembers: Array<ChatUserSummary>;
}>;

export type ChatSessionResetRequested = Readonly<{
  type: 'chatSession.reset';
}>;

export type ChatSessionReceivedEvent =
  | ChatSessionStartPendingChatRequested
  | ChatSessionSendFirstMessageRequested
  | ChatSessionSelectChatRequested
  | ChatSessionResetRequested;
