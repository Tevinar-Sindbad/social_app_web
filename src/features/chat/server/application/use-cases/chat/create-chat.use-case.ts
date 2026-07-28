import 'server-only';

import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import { UseCase } from '@/core/neutral/use-case-interfaces';
import type { ChatRepository } from '@/features/chat/server/application/repositories/chat-repository';
import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import type { Result } from 'neverthrow';

/**
 * Creates one new chat for the authenticated caller.
 */
export class CreateChatUseCase implements UseCase<
  ChatWriteResult,
  {
    memberIds: Array<string>;
    firstMessageContent: string;
  }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates chat creation to the server chat repository.
   */
  execute(params: {
    memberIds: Array<string>;
    firstMessageContent: string;
  }): Promise<Result<ChatWriteResult, Failure>> {
    return this.chatRepository.createChat(params);
  }
}
