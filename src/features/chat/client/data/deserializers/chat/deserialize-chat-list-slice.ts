import { ChatListSlice } from '@/features/chat/neutral/domain/read-models/chat-list-slice';
import type { ChatListSliceDto } from '@/features/chat/neutral/dto/chat/chat-list-slice-dto';
import { deserializeChat } from '@/features/chat/client/data/deserializers/chat/deserialize-chat';

/**
 * Converts one chat-list slice DTO into the domain read model.
 */
export function deserializeChatListSlice(
  slice: ChatListSliceDto,
): ChatListSlice {
  return new ChatListSlice({
    chats: slice.chats.map(deserializeChat),
    nextCursor: slice.nextCursor,
  });
}
