import 'server-only';

import type { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';
import type { ChatRepository } from '@/features/chat/server/application/repositories/chat-repository';
import { UseCase } from '@/core/neutral/use-case-interfaces';

/**
 * Loads one cursor-based slice of messages for a chat.
 */
export class GetChatMessageListSliceUseCase implements UseCase<
  ChatMessageListSlice,
  {
    chatId: string;
    limit: number;
    cursor?: string;
  }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates the message-slice load to the chat repository.
   */
  execute(params: { chatId: string; limit: number; cursor?: string }) {
    return this.chatRepository.getChatMessageListSlice(params);
  }
}
