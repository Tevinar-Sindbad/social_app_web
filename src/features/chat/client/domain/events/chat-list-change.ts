import type { Chat } from '@/features/chat/neutral/domain/entities/chat';

/**
 * Realtime event emitted when one chat becomes newly visible in the list.
 */
export type ChatInserted = Readonly<{
  kind: 'chatInserted';
  chat: Chat;
}>;

/**
 * Realtime event emitted when one visible chat changes.
 */
export type ChatUpdated = Readonly<{
  kind: 'chatUpdated';
  chat: Chat;
}>;

/**
 * Base type for realtime changes affecting the chat list.
 */
export type ChatListChange = ChatInserted | ChatUpdated;
