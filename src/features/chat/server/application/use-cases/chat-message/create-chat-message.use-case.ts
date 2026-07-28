import 'server-only';

import type { Failure } from '@/core/neutral/errors/failures/generic-failures';
import { UseCase } from '@/core/neutral/use-case-interfaces';
import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import type { ChatRepository } from '@/features/chat/server/application/repositories/chat-repository';
import type { Result } from 'neverthrow';

/**
 * Creates one new message inside one chat for the authenticated caller.
 */
export class CreateChatMessageUseCase implements UseCase<
  ChatWriteResult,
  {
    chatId: string;
    content: string;
  }
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Delegates chat-message creation to the server chat repository.
   */
  execute(params: {
    chatId: string;
    content: string;
  }): Promise<Result<ChatWriteResult, Failure>> {
    return this.chatRepository.createChatMessage(params);
  }
}
