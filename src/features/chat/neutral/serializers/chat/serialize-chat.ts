import type {
  Chat,
  ChatLastMessage,
} from '@/features/chat/neutral/domain/entities/chat';
import type {
  ChatDto,
  ChatLastMessageDto,
} from '@/features/chat/neutral/dto/chat/chat-dto';
import { serializeChatUserSummary } from '@/features/chat/neutral/serializers/chat/serialize-chat-user-summary';

/**
 * Converts one chat into a JSON-serializable DTO.
 */
export function serializeChat(chat: Chat): ChatDto {
  return {
    id: chat.id,
    members: chat.members.map(serializeChatUserSummary),
    lastMessage:
      chat.lastMessage === null
        ? null
        : serializeChatLastMessage(chat.lastMessage),
  };
}

/**
 * Converts one chat last-message preview into a DTO.
 */
function serializeChatLastMessage(
  lastMessage: ChatLastMessage,
): ChatLastMessageDto {
  return {
    id: lastMessage.id,
    author:
      lastMessage.author === null
        ? null
        : serializeChatUserSummary(lastMessage.author),
    content: lastMessage.content,
    createdAt: lastMessage.createdAt.toISOString(),
  };
}
