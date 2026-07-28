import 'client-only';

import type { UseCase } from '@/core/neutral/use-case-interfaces';
import type { ChatRepository } from '@/features/chat/client/domain/repositories/chat-repository';
import type { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';

/**
 * Loads one cursor-based slice of messages for one chat from the browser.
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
   * Delegates the message-slice load to the client chat repository.
   */
  execute(params: { chatId: string; limit: number; cursor?: string }) {
    return this.chatRepository.getChatMessageListSlice(params);
  }
}
