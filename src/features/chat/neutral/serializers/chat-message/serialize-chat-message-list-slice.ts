import type { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';
import type { ChatMessageListSliceDto } from '@/features/chat/neutral/dto/chat-message/chat-message-list-slice-dto';
import { serializeChatMessage } from '@/features/chat/neutral/serializers/chat-message/serialize-chat-message';

/**
 * Converts one chat-message slice into a DTO.
 */
export function serializeChatMessageListSlice(
  slice: ChatMessageListSlice,
): ChatMessageListSliceDto {
  return {
    chatMessages: slice.chatMessages.map(serializeChatMessage),
    nextCursor: slice.nextCursor,
  };
}
