import 'client-only';

import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { UseCase } from '@/core/neutral/use-case-interfaces';
import { err, type Result } from 'neverthrow';
import type { ChatRepository } from '@/features/chat/client/domain/repositories/chat-repository';
import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import { ValidationFailure } from '@/core/neutral/errors/failures/generic-failures';
import { ChatFailureMessages } from '@/features/chat/neutral/domain/failures/failure-messages';

/**
 * Parameters required to create one new chat message.
 */
export interface CreateChatMessageParams {
  readonly chatId: string;
  readonly content: string;
}

/**
 * Validates and creates one new chat message from the browser.
 */
export class CreateChatMessageUseCase implements UseCase<
  ChatWriteResult,
  CreateChatMessageParams
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Validates the browser input before delegating to the client repository.
   */
  async execute(
    params: CreateChatMessageParams,
  ): Promise<Result<ChatWriteResult, Failure>> {
    const content = params.content.trim();
    const validationFailure = this.validateCreateChatMessageInput({
      content,
    });

    if (validationFailure !== null) {
      return err(validationFailure);
    }

    return this.chatRepository.createChatMessage({
      chatId: params.chatId,
      content,
    });
  }

  /**
   * Validates the browser-side input required to create one new chat message.
   */
  private validateCreateChatMessageInput(params: {
    content: string;
  }): Failure | null {
    if (params.content.trim().length === 0) {
      return new ValidationFailure(ChatFailureMessages.messageContentRequired);
    }

    return null;
  }
}
