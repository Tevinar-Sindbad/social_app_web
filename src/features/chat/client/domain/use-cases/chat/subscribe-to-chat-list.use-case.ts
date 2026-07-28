import 'client-only';

import type { StreamUseCase } from '@/core/neutral/stream-use-case-interfaces';
import type { ChatListChange } from '@/features/chat/client/domain/events/chat-list-change';
import type { ChatRepository } from '@/features/chat/client/domain/repositories/chat-repository';

/**
 * Opens the browser-side realtime stream that emits chat-list updates.
 */
export class SubscribeToChatListUseCase implements StreamUseCase<
  ChatListChange,
  { signal: AbortSignal }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates chat-list stream opening to the client repository.
   */
  execute(params: { signal: AbortSignal }) {
    return this.chatRepository.subscribeToChatList(params);
  }
}
