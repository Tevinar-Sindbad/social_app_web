import type { ChatMessageDto } from '@/features/chat/neutral/dto/chat-message/chat-message-dto';

/**
 * Serializable chat-message realtime event payload.
 */
export type ChatMessageListEventDto = {
  readonly type: 'chat_message.added';
  readonly chatMessage: ChatMessageDto;
};
