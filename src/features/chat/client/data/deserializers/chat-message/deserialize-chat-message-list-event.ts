import type { ChatMessageListEventDto } from '@/features/chat/neutral/dto/chat-message/chat-message-list-event-dto';
import type { ChatMessageListChange } from '@/features/chat/client/domain/events/chat-message-list-change';
import { deserializeChatMessage } from '@/features/chat/client/data/deserializers/chat-message/deserialize-chat-message';

/**
 * Converts one chat-message SSE DTO into the client runtime event.
 */
export function deserializeChatMessageListEvent(
  event: ChatMessageListEventDto,
): ChatMessageListChange {
  if (event.type === 'chat_message.added') {
    return {
      kind: 'chatMessageInserted',
      chatId: event.chatMessage.chatId,
      chatMessage: deserializeChatMessage(event.chatMessage),
    };
  }

  throw new Error(`Unsupported chat message list event type: ${event.type}`);
}
