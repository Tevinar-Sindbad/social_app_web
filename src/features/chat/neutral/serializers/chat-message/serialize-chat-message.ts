import type { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';
import type { ChatMessageDto } from '@/features/chat/neutral/dto/chat-message/chat-message-dto';
import { serializeChatUserSummary } from '@/features/chat/neutral/serializers/chat/serialize-chat-user-summary';

/**
 * Converts one chat message into a JSON-serializable DTO.
 */
export function serializeChatMessage(chatMessage: ChatMessage): ChatMessageDto {
  return {
    id: chatMessage.id,
    chatId: chatMessage.chatId,
    author:
      chatMessage.author === null
        ? null
        : serializeChatUserSummary(chatMessage.author),
    content: chatMessage.content,
    createdAt: chatMessage.createdAt.toISOString(),
    updatedAt: chatMessage.updatedAt.toISOString(),
  };
}
