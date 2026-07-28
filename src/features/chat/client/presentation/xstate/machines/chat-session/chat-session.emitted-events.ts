import 'client-only';

import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import type { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';

export type ChatSessionChatResolved = Readonly<{
  type: 'chatSession.chatResolved';
  chat: Chat;
  createdChatMessage: ChatMessage | null;
}>;

export type ChatSessionEmittedEvent = ChatSessionChatResolved;
