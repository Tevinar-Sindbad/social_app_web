import type { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';

/**
 * Realtime event emitted when one message is inserted in a chat.
 */
export type ChatMessageInserted = Readonly<{
  kind: 'chatMessageInserted';
  chatId: string;
  chatMessage: ChatMessage;
}>;

/**
 * Base type for realtime changes affecting chat messages.
 */
export type ChatMessageListChange = ChatMessageInserted;
