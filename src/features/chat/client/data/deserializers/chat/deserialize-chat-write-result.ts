import { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import type { ChatWriteResultDto } from '@/features/chat/neutral/dto/chat/chat-write-result-dto';
import { deserializeChat } from '@/features/chat/client/data/deserializers/chat/deserialize-chat';
import { deserializeChatMessage } from '@/features/chat/client/data/deserializers/chat-message/deserialize-chat-message';

/**
 * Converts one chat-write DTO into the shared result object.
 */
export function deserializeChatWriteResult(
  result: ChatWriteResultDto,
): ChatWriteResult {
  return new ChatWriteResult({
    chat: deserializeChat(result.chat),
    chatMessage: deserializeChatMessage(result.chatMessage),
  });
}
