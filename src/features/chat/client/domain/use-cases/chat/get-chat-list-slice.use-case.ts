import 'client-only';

import type { UseCase } from '@/core/neutral/use-case-interfaces';
import type { ChatListSlice } from '@/features/chat/neutral/domain/read-models/chat-list-slice';
import type { ChatRepository } from '@/features/chat/client/domain/repositories/chat-repository';

/**
 * Loads one cursor-based slice of chats for the browser chat workspace.
 */
export class GetChatListSliceUseCase implements UseCase<
  ChatListSlice,
  { limit: number; cursor?: string }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates the chat-list slice load to the client chat repository.
   */
  execute(params: { limit: number; cursor?: string }) {
    return this.chatRepository.getChatListSlice(params);
  }
}
