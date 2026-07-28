import {
  Chat,
  ChatLastMessage,
} from '@/features/chat/neutral/domain/entities/chat';
import type {
  ChatDto,
  ChatLastMessageDto,
} from '@/features/chat/neutral/dto/chat/chat-dto';
import { deserializeChatUserSummary } from '@/features/chat/client/data/deserializers/common/deserialize-chat-user-summary';

/**
 * Converts one chat DTO into the domain entity.
 */
export function deserializeChat(chat: ChatDto): Chat {
  return new Chat({
    id: chat.id,
    members: chat.members.map(deserializeChatUserSummary),
    lastMessage:
      chat.lastMessage === null
        ? null
        : deserializeChatLastMessage(chat.lastMessage),
  });
}

/**
 * Converts one chat last-message DTO into the domain entity.
 */
function deserializeChatLastMessage(
  lastMessage: ChatLastMessageDto,
): ChatLastMessage {
  return new ChatLastMessage({
    id: lastMessage.id,
    author:
      lastMessage.author === null
        ? null
        : deserializeChatUserSummary(lastMessage.author),
    content: lastMessage.content,
    createdAt: new Date(lastMessage.createdAt),
  });
}
