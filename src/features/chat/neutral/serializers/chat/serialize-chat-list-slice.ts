import type { ChatListSlice } from '@/features/chat/neutral/domain/read-models/chat-list-slice';
import type { ChatListSliceDto } from '@/features/chat/neutral/dto/chat/chat-list-slice-dto';
import { serializeChat } from '@/features/chat/neutral/serializers/chat/serialize-chat';

/**
 * Converts one chat-list slice into a DTO.
 */
export function serializeChatListSlice(slice: ChatListSlice): ChatListSliceDto {
  return {
    chats: slice.chats.map(serializeChat),
    nextCursor: slice.nextCursor,
  };
}
