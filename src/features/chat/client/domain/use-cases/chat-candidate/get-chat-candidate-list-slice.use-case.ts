import 'client-only';

import type { UseCase } from '@/core/neutral/use-case-interfaces';
import type { ChatRepository } from '@/features/chat/client/domain/repositories/chat-repository';
import type { ChatCandidateListSlice } from '@/features/chat/neutral/domain/read-models/chat-candidate-list-slice';

/**
 * Loads one cursor-based slice of chat candidates for the browser workspace.
 */
export class GetChatCandidateListSliceUseCase implements UseCase<
  ChatCandidateListSlice,
  { limit: number; cursor?: string }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates the candidate-slice load to the client chat repository.
   */
  execute(params: { limit: number; cursor?: string }) {
    return this.chatRepository.getChatCandidateListSlice(params);
  }
}
