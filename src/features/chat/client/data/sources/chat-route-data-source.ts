'use client';

import 'client-only';

import type { AxiosInstance } from 'axios';
import { guardRouteDataSourceCall } from '@/core/client/errors/route-data-source-exceptions/route-data-source-exceptions-mapper';
import { BrowserHttpSseClient } from '@/core/client/network/sse/browser-http-sse-client';
import {
  isHeartbeatServerSentEvent,
  type ServerSentEvent,
} from '@/core/client/network/sse/server-sent-event';
import type { ChatCandidateListSliceDto } from '@/features/chat/neutral/dto/chat-candidate/chat-candidate-list-slice-dto';
import type { ChatDto } from '@/features/chat/neutral/dto/chat/chat-dto';
import type { ChatListEventDto } from '@/features/chat/neutral/dto/chat/chat-list-event-dto';
import type { ChatListSliceDto } from '@/features/chat/neutral/dto/chat/chat-list-slice-dto';
import type { ChatMessageListEventDto } from '@/features/chat/neutral/dto/chat-message/chat-message-list-event-dto';
import type { ChatMessageListSliceDto } from '@/features/chat/neutral/dto/chat-message/chat-message-list-slice-dto';
import type { ChatWriteResultDto } from '@/features/chat/neutral/dto/chat/chat-write-result-dto';
import { apiRoutes } from '@/shell/neutral/routes-contracts/api-routes';

/**
 * Browser data source that talks to the Next.js chat route handlers.
 */
export class ChatRouteDataSource {
  constructor(
    serverSentEventsClient: BrowserHttpSseClient,
    axiosInstance: AxiosInstance,
  ) {
    this.serverSentEventsClient = serverSentEventsClient;
    this.axiosInstance = axiosInstance;
  }

  private readonly serverSentEventsClient: BrowserHttpSseClient;
  private readonly axiosInstance: AxiosInstance;

  /**
   * Loads one cursor-based chat-candidate slice from the chat candidates
   * route.
   */
  getChatCandidateListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<ChatCandidateListSliceDto> {
    return guardRouteDataSourceCall(async () => {
      const response = await this.axiosInstance.get<ChatCandidateListSliceDto>(
        `${apiRoutes.chat.candidates}?${new URLSearchParams({
          limit: String(params.limit),
          ...(params.cursor === undefined ? {} : { cursor: params.cursor }),
        }).toString()}`,
      );

      return response.data;
    });
  }

  /**
   * Loads one cursor-based chat slice from the chat list route.
   */
  getChatListSlice(params: {
    limit: number;
    cursor?: string;
  }): Promise<ChatListSliceDto> {
    return guardRouteDataSourceCall(async () => {
      const response = await this.axiosInstance.get<ChatListSliceDto>(
        `${apiRoutes.chat.list}?${new URLSearchParams({
          limit: String(params.limit),
          ...(params.cursor === undefined ? {} : { cursor: params.cursor }),
        }).toString()}`,
      );

      return response.data;
    });
  }

  /**
   * Creates one chat with its first message through the chat creation route.
   */
  createChat(params: {
    memberIds: Array<string>;
    firstMessageContent: string;
  }): Promise<ChatWriteResultDto> {
    return guardRouteDataSourceCall(async () => {
      const response = await this.axiosInstance.post<ChatWriteResultDto>(
        apiRoutes.chat.list,
        {
          members: params.memberIds,
          firstMessageContent: params.firstMessageContent,
        },
      );

      return response.data;
    });
  }

  /**
   * Looks up one chat by the exact set of member ids.
   */
  getChatByMembers(params: {
    memberIds: Array<string>;
  }): Promise<ChatDto | null> {
    return guardRouteDataSourceCall(async () => {
      const response = await this.axiosInstance.get<ChatDto | null>(
        `${apiRoutes.chat.byMembers}?${new URLSearchParams({
          members: params.memberIds.join(','),
        }).toString()}`,
      );

      return response.data;
    });
  }

  /**
   * Loads one cursor-based message slice for the target chat.
   */
  getChatMessageListSlice(params: {
    chatId: string;
    limit: number;
    cursor?: string;
  }): Promise<ChatMessageListSliceDto> {
    return guardRouteDataSourceCall(async () => {
      const response = await this.axiosInstance.get<ChatMessageListSliceDto>(
        `${apiRoutes.chat.messages(params.chatId)}?${new URLSearchParams({
          limit: String(params.limit),
          ...(params.cursor === undefined ? {} : { cursor: params.cursor }),
        }).toString()}`,
      );

      return response.data;
    });
  }

  /**
   * Creates one new chat message through the chat-message route.
   */
  createChatMessage(params: {
    chatId: string;
    content: string;
  }): Promise<ChatWriteResultDto> {
    return guardRouteDataSourceCall(async () => {
      const response = await this.axiosInstance.post<ChatWriteResultDto>(
        apiRoutes.chat.messages(params.chatId),
        {
          content: params.content,
        },
      );

      return response.data;
    });
  }

  /**
   * Opens the chat-list SSE route and yields event payloads until the provided
   * `AbortSignal` is aborted.
   */
  async *subscribeToChatList(params: {
    signal: AbortSignal;
  }): AsyncIterable<ChatListEventDto> {
    for await (const event of this.serverSentEventsClient.connect(
      apiRoutes.chat.events,
      {
        signal: params.signal,
      },
    )) {
      if (isHeartbeatServerSentEvent(event)) {
        continue;
      }

      yield readChatListEventDto(event);
    }
  }

  /**
   * Opens the chat-message SSE route for the target chat and yields event
   * payloads until the provided `AbortSignal` is aborted.
   */
  async *subscribeToChatMessageList(params: {
    chatId: string;
    signal: AbortSignal;
  }): AsyncIterable<ChatMessageListEventDto> {
    for await (const event of this.serverSentEventsClient.connect(
      apiRoutes.chat.messageEvents(params.chatId),
      {
        signal: params.signal,
      },
    )) {
      if (isHeartbeatServerSentEvent(event)) {
        continue;
      }

      yield readChatMessageListEventDto(event);
    }
  }
}

function readChatListEventDto(event: ServerSentEvent): ChatListEventDto {
  if (typeof event.data !== 'object' || event.data === null) {
    throw new Error('Chat list event payload is invalid.');
  }

  return event.data as ChatListEventDto;
}

function readChatMessageListEventDto(
  event: ServerSentEvent,
): ChatMessageListEventDto {
  if (typeof event.data !== 'object' || event.data === null) {
    throw new Error('Chat message event payload is invalid.');
  }

  return event.data as ChatMessageListEventDto;
}
