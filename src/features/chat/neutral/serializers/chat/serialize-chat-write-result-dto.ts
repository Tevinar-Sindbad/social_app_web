import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import type { ChatWriteResultDto } from '@/features/chat/neutral/dto/chat/chat-write-result-dto';
import { serializeChat } from '@/features/chat/neutral/serializers/chat/serialize-chat';
import { serializeChatMessage } from '@/features/chat/neutral/serializers/chat-message/serialize-chat-message';

/**
 * Converts one chat write result into a DTO.
 */
export function serializeChatWriteResultDto(
  result: ChatWriteResult,
): ChatWriteResultDto {
  return {
    chat: serializeChat(result.chat),
    chatMessage: serializeChatMessage(result.chatMessage),
  };
}
