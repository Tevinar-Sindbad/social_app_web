import { ChatMessage } from '@/features/chat/neutral/domain/entities/chat-message';
import type { ChatMessageDto } from '@/features/chat/neutral/dto/chat-message/chat-message-dto';
import { deserializeChatUserSummary } from '@/features/chat/client/data/deserializers/common/deserialize-chat-user-summary';

/**
 * Converts one chat-message DTO into the domain entity.
 */
export function deserializeChatMessage(
  chatMessage: ChatMessageDto,
): ChatMessage {
  return new ChatMessage({
    id: chatMessage.id,
    chatId: chatMessage.chatId,
    author:
      chatMessage.author === null
        ? null
        : deserializeChatUserSummary(chatMessage.author),
    content: chatMessage.content,
    createdAt: new Date(chatMessage.createdAt),
    updatedAt: new Date(chatMessage.updatedAt),
  });
}
