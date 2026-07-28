import type { ChatDto } from '@/features/chat/neutral/dto/chat/chat-dto';
import type { ChatMessageDto } from '@/features/chat/neutral/dto/chat-message/chat-message-dto';

/**
 * Serializable payload returned after a successful chat write.
 */
export type ChatWriteResultDto = {
  readonly chat: ChatDto;
  readonly chatMessage: ChatMessageDto;
};
