import type { ChatDto } from '@/features/chat/neutral/dto/chat/chat-dto';

/**
 * Serializable chat-list realtime event payload.
 */
export type ChatListEventDto = {
  readonly type: 'chat.added' | 'chat.updated';
  readonly chat: ChatDto;
};
