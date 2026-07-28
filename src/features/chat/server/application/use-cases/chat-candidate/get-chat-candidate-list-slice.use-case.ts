import 'server-only';

import type { ChatCandidateListSlice } from '@/features/chat/neutral/domain/read-models/chat-candidate-list-slice';
import type { ChatRepository } from '@/features/chat/server/application/repositories/chat-repository';
import { UseCase } from '@/core/neutral/use-case-interfaces';

/**
 * Loads one cursor-based slice of chat candidates.
 */
export class GetChatCandidateListSliceUseCase implements UseCase<
  ChatCandidateListSlice,
  {
    limit: number;
    cursor?: string;
  }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates the candidate-slice load to the chat repository.
   */
  execute(params: { limit: number; cursor?: string }) {
    return this.chatRepository.getChatCandidateListSlice(params);
  }
}
