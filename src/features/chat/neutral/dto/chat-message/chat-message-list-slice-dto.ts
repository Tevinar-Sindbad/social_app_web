import type { ChatMessageDto } from '@/features/chat/neutral/dto/chat-message/chat-message-dto';

/**
 * Serializable cursor-based chat-message payload.
 */
export type ChatMessageListSliceDto = {
  readonly chatMessages: Array<ChatMessageDto>;
  readonly nextCursor: string | null;
};
