import { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';
import type { ChatMessageListSliceDto } from '@/features/chat/neutral/dto/chat-message/chat-message-list-slice-dto';
import { deserializeChatMessage } from '@/features/chat/client/data/deserializers/chat-message/deserialize-chat-message';

/**
 * Converts one chat-message slice DTO into the domain read model.
 */
export function deserializeChatMessageListSlice(
  slice: ChatMessageListSliceDto,
): ChatMessageListSlice {
  return new ChatMessageListSlice({
    chatMessages: slice.chatMessages.map(deserializeChatMessage),
    nextCursor: slice.nextCursor,
  });
}
