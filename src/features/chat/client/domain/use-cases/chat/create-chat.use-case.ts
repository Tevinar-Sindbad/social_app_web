import 'client-only';

import type { Failure } from '@/core/neutral/errors/failures/failure';
import type { UseCase } from '@/core/neutral/use-case-interfaces';
import { err, type Result } from 'neverthrow';
import type { ChatRepository } from '@/features/chat/client/domain/repositories/chat-repository';
import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import { ValidationFailure } from '@/core/neutral/errors/failures/generic-failures';
import { ChatFailureMessages } from '@/features/chat/neutral/domain/failures/failure-messages';

/**
 * Parameters required to create one new chat.
 */
export interface CreateChatParams {
  readonly memberIds: Array<string>;
  readonly firstMessageContent: string;
}

/**
 * Validates and creates one new chat from the browser.
 */
export class CreateChatUseCase implements UseCase<
  ChatWriteResult,
  CreateChatParams
> {
  constructor(private readonly chatRepository: ChatRepository) {}

  /**
   * Validates the browser input before delegating to the client repository.
   */
  async execute(
    params: CreateChatParams,
  ): Promise<Result<ChatWriteResult, Failure>> {
    const firstMessageContent = params.firstMessageContent.trim();
    const validationFailure = this.validateCreateChatInput({
      memberIds: params.memberIds,
      firstMessageContent,
    });

    if (validationFailure !== null) {
      return err(validationFailure);
    }

    return this.chatRepository.createChat({
      memberIds: params.memberIds,
      firstMessageContent,
    });
  }

  /**
   * Validates the browser-side input required to create one new chat.
   */
  private validateCreateChatInput(params: {
    memberIds: Array<string>;
    firstMessageContent: string;
  }): Failure | null {
    if (params.memberIds.length === 0) {
      return new ValidationFailure(ChatFailureMessages.memberSelectionRequired);
    }

    if (params.firstMessageContent.trim().length === 0) {
      return new ValidationFailure(
        ChatFailureMessages.firstMessageContentRequired,
      );
    }

    return null;
  }
}
