import 'client-only';

import type { Chat } from '@/features/chat/neutral/domain/entities/chat';

/**
 * Public events handled by the chat-list machine.
 */
export type ChatListLoadNextSliceRequested = Readonly<{
  type: 'chatList.loadNextSlice';
}>;

export type ChatListUpsertChatRequested = Readonly<{
  type: 'chatList.upsertChat';
  chat: Chat;
}>;

export type ChatListReceivedEvent =
  ChatListLoadNextSliceRequested | ChatListUpsertChatRequested;
