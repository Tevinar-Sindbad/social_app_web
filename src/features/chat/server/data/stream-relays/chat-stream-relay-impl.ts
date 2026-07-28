import 'server-only';

import {
  UnexpectedFailure,
  type Failure,
} from '@/core/neutral/errors/failures/generic-failures';
import type { PinoAppLogger } from '@/core/server/logging/pino-app-logger';
import { mapChatExceptionToFailure } from '@/features/chat/server/application/failures/chat-failures-mapper';
import type { ChatStreamRelay } from '@/features/chat/server/application/stream-relays/chat-stream-relay';
import type { ChatRemoteDataSource } from '@/features/chat/server/data/sources/chat-remote-data-source';

/**
 * Concrete `ChatStreamRelay` backed by the backend SSE chat endpoints.
 */
export class ChatStreamRelayImpl implements ChatStreamRelay {
  constructor(params: {
    chatRemoteDataSource: ChatRemoteDataSource;
    appLogger: PinoAppLogger;
  }) {
    this.chatRemoteDataSource = params.chatRemoteDataSource;
    this.appLogger = params.appLogger;
  }

  private readonly chatRemoteDataSource: ChatRemoteDataSource;
  private readonly appLogger: PinoAppLogger;

  async relayChatListStream(params: { request: Request }): Promise<Response> {
    try {
      return await this.chatRemoteDataSource.openChatListStreamResponse(params);
    } catch (error) {
      this.logUnexpectedFailure({
        error,
        message: 'Open chat list stream failed unexpectedly',
      });
      throw error;
    }
  }

  async relayChatMessageListStream(params: {
    request: Request;
    chatId: string;
  }): Promise<Response> {
    try {
      return await this.chatRemoteDataSource.openChatMessageListStreamResponse(
        params,
      );
    } catch (error) {
      this.logUnexpectedFailure({
        error,
        message: 'Open chat message list stream failed unexpectedly',
      });
      throw error;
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
