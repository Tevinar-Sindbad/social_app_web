import 'client-only';

import type { UseCase } from '@/core/neutral/use-case-interfaces';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import type { ChatRepository } from '@/features/chat/client/domain/repositories/chat-repository';

/**
 * Looks up one chat by its exact member set from the browser.
 */
export class GetChatByMembersUseCase implements UseCase<
  Chat | null,
  { memberIds: Array<string> }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates the member-set lookup to the client chat repository.
   */
  execute(params: { memberIds: Array<string> }) {
    return this.chatRepository.getChatByMembers(params);
  }
}
