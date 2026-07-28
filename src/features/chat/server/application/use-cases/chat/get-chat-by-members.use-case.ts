import 'server-only';

import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import type { ChatRepository } from '@/features/chat/server/application/repositories/chat-repository';
import { UseCase } from '@/core/neutral/use-case-interfaces';

/**
 * Looks up one chat by its exact member set.
 */
export class GetChatByMembersUseCase implements UseCase<
  Chat | null,
  {
    memberIds: Array<string>;
  }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates the member-set lookup to the chat repository.
   */
  execute(params: { memberIds: Array<string> }) {
    return this.chatRepository.getChatByMembers(params);
  }
}
