'use client';

import 'client-only';

import { err, ok, type Result } from 'neverthrow';
import { ClientAppLogger } from '@/core/client/logging/client-app-logger';
import type { Failure } from '@/core/neutral/errors/failures/failure';
import { UnexpectedFailure } from '@/core/neutral/errors/failures/generic-failures';
import { deserializeChat } from '@/features/chat/client/data/deserializers/chat/deserialize-chat';
import { deserializeChatCandidateListSlice } from '@/features/chat/client/data/deserializers/chat-candidate/deserialize-chat-candidate-list-slice';
import { deserializeChatListEvent } from '@/features/chat/client/data/deserializers/chat/deserialize-chat-list-event';
import { deserializeChatListSlice } from '@/features/chat/client/data/deserializers/chat/deserialize-chat-list-slice';
import { deserializeChatMessageListEvent } from '@/features/chat/client/data/deserializers/chat-message/deserialize-chat-message-list-event';
import { deserializeChatMessageListSlice } from '@/features/chat/client/data/deserializers/chat-message/deserialize-chat-message-list-slice';
import { deserializeChatWriteResult } from '@/features/chat/client/data/deserializers/chat/deserialize-chat-write-result';
import type { ChatRouteDataSource } from '@/features/chat/client/data/sources/chat-route-data-source';
import type { ChatListChange } from '@/features/chat/client/domain/events/chat-list-change';
import type { ChatMessageListChange } from '@/features/chat/client/domain/events/chat-message-list-change';
import { mapChatClientErrorToFailure } from '@/features/chat/client/domain/failures/chat-failures-mapper';
import type { ChatRepository } from '@/features/chat/client/domain/repositories/chat-repository';
import type { ChatWriteResult } from '@/features/chat/client/domain/results/chat-write-result';
import type { Chat } from '@/features/chat/neutral/domain/entities/chat';
import type { ChatCandidateListSlice } from '@/features/chat/neutral/domain/read-models/chat-candidate-list-slice';
import type { ChatListSlice } from '@/features/chat/neutral/domain/read-models/chat-list-slice';
import type { ChatMessageListSlice } from '@/features/chat/neutral/domain/read-models/chat-message-list-slice';

/**
 * Browser-side `ChatRepository` backed by Next.js route handlers.
 */
export class ChatRepositoryImpl implements ChatRepository {
  constructor(params: {
    chatRouteDataSource: ChatRouteDataSource;
    clientAppLogger: ClientAppLogger;
  }) {
    this.chatRouteDataSource = params.chatRouteDataSource;
    this.clientAppLogger = params.clientAppLogger;
  }

  private readonly chatRouteDataSource: ChatRouteDataSource;

  private readonly clientAppLogger: ClientAppLogger;

  async getChatCandidateListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<ChatCandidateListSlice, Failure>> {
    try {
      const slice =
        await this.chatRouteDataSource.getChatCandidateListSlice(params);
      return ok(deserializeChatCandidateListSlice(slice));
    } catch (error) {
      return err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'getChatCandidateListSlice',
        }),
      );
    }
  }

  async createChat(params: {
    memberIds: Array<string>;
    firstMessageContent: string;
  }): Promise<Result<ChatWriteResult, Failure>> {
    try {
      const result = await this.chatRouteDataSource.createChat(params);
      return ok(deserializeChatWriteResult(result));
    } catch (error) {
      return err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'createChat',
        }),
      );
    }
  }

  async getChatListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<Result<ChatListSlice, Failure>> {
    try {
      const slice = await this.chatRouteDataSource.getChatListSlice(params);
      return ok(deserializeChatListSlice(slice));
    } catch (error) {
      return err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'getChatListSlice',
        }),
      );
    }
  }

  async getChatByMembers(params: {
    memberIds: Array<string>;
  }): Promise<Result<Chat | null, Failure>> {
    try {
      const chat = await this.chatRouteDataSource.getChatByMembers(params);
      return ok(chat === null ? null : deserializeChat(chat));
    } catch (error) {
      return err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'getChatByMembers',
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
        await this.chatRouteDataSource.getChatMessageListSlice(params);
      return ok(deserializeChatMessageListSlice(slice));
    } catch (error) {
      return err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'getChatMessageListSlice',
        }),
      );
    }
  }

  async createChatMessage(params: {
    chatId: string;
    content: string;
  }): Promise<Result<ChatWriteResult, Failure>> {
    try {
      const result = await this.chatRouteDataSource.createChatMessage(params);
      return ok(deserializeChatWriteResult(result));
    } catch (error) {
      return err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'createChatMessage',
        }),
      );
    }
  }

  async *subscribeToChatList(params: {
    signal: AbortSignal;
  }): AsyncIterable<Result<ChatListChange, Failure>> {
    try {
      for await (const event of this.chatRouteDataSource.subscribeToChatList(
        params,
      )) {
        yield ok(deserializeChatListEvent(event));
      }
    } catch (error) {
      if (params.signal.aborted) {
        return;
      }

      yield err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'subscribeToChatList',
        }),
      );
    }
  }

  async *subscribeToChatMessageList(params: {
    chatId: string;
    signal: AbortSignal;
  }): AsyncIterable<Result<ChatMessageListChange, Failure>> {
    try {
      for await (const event of this.chatRouteDataSource.subscribeToChatMessageList(
        params,
      )) {
        yield ok(deserializeChatMessageListEvent(event));
      }
    } catch (error) {
      if (params.signal.aborted) {
        return;
      }

      yield err(
        this.mapRepositoryErrorToFailure({
          error,
          operation: 'subscribeToChatMessageList',
        }),
      );
    }
  }

  private mapRepositoryErrorToFailure(params: {
    error: unknown;
    operation: string;
  }): Failure {
    const failure = mapChatClientErrorToFailure(params.error);

    if (failure instanceof UnexpectedFailure) {
      this.clientAppLogger.error(
        `Unexpected chat client repository failure during ${params.operation}.`,
        params.error,
      );
    }

    return failure;
  }
}
