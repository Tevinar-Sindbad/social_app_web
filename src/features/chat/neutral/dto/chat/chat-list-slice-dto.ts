import type { ChatDto } from '@/features/chat/neutral/dto/chat/chat-dto';

/**
 * Serializable cursor-based chat-list payload.
 */
export type ChatListSliceDto = {
  readonly chats: Array<ChatDto>;
  readonly nextCursor: string | null;
};
