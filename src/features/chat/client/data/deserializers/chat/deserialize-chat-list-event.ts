import type { ChatListEventDto } from '@/features/chat/neutral/dto/chat/chat-list-event-dto';
import type { ChatListChange } from '@/features/chat/client/domain/events/chat-list-change';
import { deserializeChat } from '@/features/chat/client/data/deserializers/chat/deserialize-chat';

/**
 * Converts one chat-list SSE DTO into the client runtime event.
 */
export function deserializeChatListEvent(
  event: ChatListEventDto,
): ChatListChange {
  switch (event.type) {
    case 'chat.added':
      return {
        kind: 'chatInserted',
        chat: deserializeChat(event.chat),
      };

    case 'chat.updated':
      return {
        kind: 'chatUpdated',
        chat: deserializeChat(event.chat),
      };
  }
}
