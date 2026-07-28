import 'server-only';

import { err, ok, type Result } from 'neverthrow';
import {
  type Failure,
  UnexpectedFailure,
} from '@/core/neutral/errors/failures/generic-failures';
import type { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import type { ChatCandidateListSlice } from '@/features/chat/neutral/domain/read-models/chat-candidate-list-slice';
import type { ChatListSlice } from '@/features/chat/neutral/domain/read-models/chat-list-slice';
import type { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';
import type { ChatRemoteDataSource } from '@/features/chat/server/data/sources/chat-remote-data-source';
import { mapChatExceptionToFailure } from '@/features/chat/server/application/failures/chat-failures-mapper';
import type { ChatRepository } from '@/features/chat/server/application/repositories/chat-repository';

/**
 * Concrete `ChatRepository` backed by backend chat endpoints.
 */
export class ChatRepositoryImpl implements ChatRepository {
  constructor(params: {
    chatRemoteDataSource: ChatRemoteDataSource;
    appLogger: PinoAppLogger;
  }) {
    this.chatRemoteDataSource = params.chatRemoteDataSource;
    this.appLogger = params.appLogger;
  }

  private readonly chatRemoteDataSource: ChatRemoteDataSource;
  private readonly appLogger: PinoAppLogger;

  async getChatCandidateListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<ChatCandidateListSlice, Failure>> {
    try {
      const slice =
        await this.chatRemoteDataSource.getChatCandidateListSlice(params);
      return ok(slice.toReadModel());
    } catch (error) {
      return err(
        this.logUnexpectedFailure({
          error,
          message: 'Get chat candidate list slice failed unexpectedly',
        }),
      );
    }
  }

  async createChat(params: {
    memberIds: Array<string>;
    firstMessageContent: string;
  }): Promise<Result<ChatWriteResult, Failure>> {
    try {
      const result = await this.chatRemoteDataSource.createChat(params);
      return ok(result.toResult());
    } catch (error) {
      return err(
        this.logUnexpectedFailure({
          error,
          message: 'Create chat failed unexpectedly',
        }),
      );
    }
  }

  async getChatListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<ChatListSlice, Failure>> {
    try {
      const slice = await this.chatRemoteDataSource.getChatListSlice(params);
      return ok(slice.toReadModel());
    } catch (error) {
      return err(
        this.logUnexpectedFailure({
          error,
          message: 'Get chat list slice failed unexpectedly',
        }),
      );
    }
  }

  async getChatByMembers(params: {
    memberIds: Array<string>;
  }): Promise<Result<Chat | null, Failure>> {
    try {
      const chat = await this.chatRemoteDataSource.getChatByMembers(params);
      return ok(chat?.toEntity() ?? null);
    } catch (error) {
      return err(
        this.logUnexpectedFailure({
          error,
          message: 'Get chat by members failed unexpectedly',
        }),
      );
    }
  }

  async getChatMessageListSlice(params: {
    chatId: string;
    limit: number;
    cursor?: string;
  }): Promise<Result<ChatMessageListSlice, Failure>> {
    try {
      const slice =
        await this.chatRemoteDataSource.getChatMessageListSlice(params);
      return ok(slice.toReadModel());
    } catch (error) {
      return err(
        this.logUnexpectedFailure({
          error,
          message: 'Get chat message list slice failed unexpectedly',
        }),
      );
    }
  }

  async createChatMessage(params: {
    chatId: string;
    content: string;
  }): Promise<Result<ChatWriteResult, Failure>> {
    try {
      const result = await this.chatRemoteDataSource.createChatMessage(params);
      return ok(result.toResult());
    } catch (error) {
      return err(
        this.logUnexpectedFailure({
          error,
          message: 'Create chat message failed unexpectedly',
        }),
      );
    }
  }

  private logUnexpectedFailure(params: {
    error: unknown;
    message: string;
  }): Failure {
    const failure = mapChatExceptionToFailure(params.error);

    if (failure instanceof UnexpectedFailure) {
      this.appLogger.error(params.message, params.error);
    }

    return failure;
  }
}
