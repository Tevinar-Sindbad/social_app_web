import 'server-only';

import type { AxiosInstance } from 'axios';
import { guardRemoteDataSourceCall } from '@/core/server/errors/remote-data-source-exceptions/remote-data-source-exceptions-mapper';
import { JsonReader } from '@/core/neutral/serialization/json-reader';
import { ChatModel } from '@/features/chat/server/data/models/common/chat-model';
import { ChatCandidateListSliceModel } from '@/features/chat/server/data/models/pagination/chat-candidate-list-slice-model';
import { ChatListSliceModel } from '@/features/chat/server/data/models/pagination/chat-list-slice-model';
import { ChatMessageListSliceModel } from '@/features/chat/server/data/models/pagination/chat-message-list-slice-model';
import { ChatWriteResultModel } from '@/features/chat/server/data/models/results/chat-write-result-model';
import { ServerHttpSseClient } from '@/shell/server/network/sse/server-http-sse-client';

/**
 * Dependency-injection token for the server-side chat remote data source.
 */
export const CHAT_REMOTE_DATA_SOURCE = Symbol('CHAT_REMOTE_DATA_SOURCE');

/**
 * Remote boundary for protected backend chat requests.
 */
export interface ChatRemoteDataSource {
  /// Fetches one cursor-based slice of chat candidates.
  getChatCandidateListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<ChatCandidateListSliceModel>;

  /// Creates a new chat with its first message.
  createChat(params: {
    memberIds: Array<string>;
    firstMessageContent: string;
  }): Promise<ChatWriteResultModel>;

  /// Fetches one cursor-based slice of chats ordered by recent activity.
  getChatListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<ChatListSliceModel>;

  /// Looks up one existing chat by its exact member set.
  /// The current user is implicitly included in the member set.
  /// Passing it explicitly is optional but allowed for convenience.
  getChatByMembers(params: {
    memberIds: Array<string>;
  }): Promise<ChatModel | null>;

  /// Fetches one cursor-based slice of messages inside the target chat.
  getChatMessageListSlice(params: {
    chatId: string;
    limit: number;
    cursor?: string;
  }): Promise<ChatMessageListSliceModel>;

  /// Creates one new message inside the target chat.
  createChatMessage(params: {
    chatId: string;
    content: string;
  }): Promise<ChatWriteResultModel>;

  /// Opens the raw realtime chat-list SSE response.
  openChatListStreamResponse(params: { request: Request }): Promise<Response>;

  /// Opens the raw realtime chat-message SSE response for one chat.
  openChatMessageListStreamResponse(params: {
    request: Request;
    chatId: string;
  }): Promise<Response>;
}

/**
 * Default `ChatRemoteDataSource` implementation backed by the authenticated
 * backend HTTP API and SSE endpoints.
 */
export class ChatRemoteDataSourceImpl implements ChatRemoteDataSource {
  constructor(params: {
    axiosInstance: AxiosInstance;
    serverSentEventsClient: ServerHttpSseClient;
  }) {
    this.axiosInstance = params.axiosInstance;
    this.serverSentEventsClient = params.serverSentEventsClient;
  }

  private readonly axiosInstance: AxiosInstance;
  private readonly serverSentEventsClient: ServerHttpSseClient;

  getChatCandidateListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<ChatCandidateListSliceModel> {
    return guardRemoteDataSourceCall(async () => {
      const response = await this.axiosInstance.get<Record<string, unknown>>(
        '/chats/candidates',
        {
          params: {
            limit: params.limit,
            ...(params.cursor === undefined ? {} : { cursor: params.cursor }),
          },
        },
      );

      return ChatCandidateListSliceModel.fromJson(
        JsonReader.asObject(
          response.data,
          'response',
          'getChatCandidateListSlice response payload',
        ),
      );
    });
  }

  createChat(params: {
    memberIds: Array<string>;
    firstMessageContent: string;
  }): Promise<ChatWriteResultModel> {
    return guardRemoteDataSourceCall(async () => {
      const response = await this.axiosInstance.post<Record<string, unknown>>(
        '/chats',
        {
          members: params.memberIds,
          firstMessageContent: params.firstMessageContent,
        },
      );

      return ChatWriteResultModel.fromJson(
        JsonReader.asObject(
          response.data,
          'response',
          'createChat response payload',
        ),
      );
    });
  }

  getChatListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<ChatListSliceModel> {
    return guardRemoteDataSourceCall(async () => {
      const response = await this.axiosInstance.get<Record<string, unknown>>(
        '/chats',
        {
          params: {
            limit: params.limit,
            ...(params.cursor === undefined ? {} : { cursor: params.cursor }),
          },
        },
      );

      return ChatListSliceModel.fromJson(
        JsonReader.asObject(
          response.data,
          'response',
          'getChatListSlice response payload',
        ),
      );
    });
  }

  async getChatByMembers(params: {
    memberIds: Array<string>;
  }): Promise<ChatModel | null> {
    return guardRemoteDataSourceCall(async () => {
      const response = await this.axiosInstance.get<unknown>(
        '/chats/by-members',
        {
          params: {
            members: params.memberIds.join(','),
          },
        },
      );

      const body = response.data;
      // The backend may reply with an empty 200 body when no exact chat exists.
      // Normalize that transport shape to the domain-level `null`.
      if (body == null || (typeof body === 'string' && body.trim() === '')) {
        return null;
      }

      return ChatModel.fromJson(
        JsonReader.asObject(
          body,
          'response',
          'getChatByMembers response payload',
        ),
      );
    });
  }

  getChatMessageListSlice(params: {
    chatId: string;
    limit: number;
    cursor?: string;
  }): Promise<ChatMessageListSliceModel> {
    return guardRemoteDataSourceCall(async () => {
      const response = await this.axiosInstance.get<Record<string, unknown>>(
        `/chats/${params.chatId}/messages`,
        {
          params: {
            limit: params.limit,
            ...(params.cursor === undefined ? {} : { cursor: params.cursor }),
          },
        },
      );

      return ChatMessageListSliceModel.fromJson(
        JsonReader.asObject(
          response.data,
          'response',
          'getChatMessageListSlice response payload',
        ),
      );
    });
  }

  createChatMessage(params: {
    chatId: string;
    content: string;
  }): Promise<ChatWriteResultModel> {
    return guardRemoteDataSourceCall(async () => {
      const response = await this.axiosInstance.post<Record<string, unknown>>(
        `/chats/${params.chatId}/messages`,
        {
          content: params.content,
        },
      );

      return ChatWriteResultModel.fromJson(
        JsonReader.asObject(
          response.data,
          'response',
          'createChatMessage response payload',
        ),
      );
    });
  }

  openChatListStreamResponse(params: { request: Request }): Promise<Response> {
    return guardRemoteDataSourceCall(() =>
      this.serverSentEventsClient.connectResponse({
        request: params.request,
        path: '/chats/events',
      }),
    );
  }

  openChatMessageListStreamResponse(params: {
    request: Request;
    chatId: string;
  }): Promise<Response> {
    return guardRemoteDataSourceCall(() =>
      this.serverSentEventsClient.connectResponse({
        request: params.request,
        path: `/chats/${params.chatId}/messages/events`,
      }),
    );
  }
}
