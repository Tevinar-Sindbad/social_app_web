import 'client-only';

import type { StreamUseCase } from '@/core/neutral/stream-use-case-interfaces';
import type { ChatMessageListChange } from '@/features/chat/client/domain/events/chat-message-list-change';
import type { ChatRepository } from '@/features/chat/client/domain/repositories/chat-repository';

/**
 * Opens the browser-side realtime stream that emits chat-message updates for
 * one chat.
 */
export class SubscribeToChatMessageListUseCase implements StreamUseCase<
  ChatMessageListChange,
  {
    chatId: string;
    signal: AbortSignal;
  }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates chat-message stream opening to the client repository.
   */
  execute(params: { chatId: string; signal: AbortSignal }) {
    return this.chatRepository.subscribeToChatMessageList(params);
  }
}
