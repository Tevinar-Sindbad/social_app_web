import 'server-only';

import type { ChatListSlice } from '@/features/chat/neutral/domain/read-models/chat-list-slice';
import type { ChatRepository } from '@/features/chat/server/application/repositories/chat-repository';
import { UseCase } from '@/core/neutral/use-case-interfaces';

/**
 * Loads one cursor-based slice of chats.
 */
export class GetChatListSliceUseCase implements UseCase<
  ChatListSlice,
  {
    limit: number;
    cursor?: string;
  }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates the chat-list slice load to the chat repository.
   */
  execute(params: { limit: number; cursor?: string }) {
    return this.chatRepository.getChatListSlice(params);
  }
}
