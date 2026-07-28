import { createFailureJsonResponse } from '@/core/server/errors/failures/create-failure-json-response';
import { mapChatExceptionToFailure } from '@/features/chat/server/application/failures/chat-failures-mapper';
import {
  CHAT_STREAM_RELAY,
  type ChatStreamRelay,
} from '@/features/chat/server/application/stream-relays/chat-stream-relay';
import { serverContainer } from '@/shell/server/dependencies/init-dependencies';

/**
 * Opens the realtime chat-list stream for the authenticated caller.
 *
 * @param request Incoming HTTP request. Its AbortSignal is forwarded to
 * the relayed backend SSE request.
 * @returns Streaming SSE response relayed from the backend chat-list events
 * endpoint.
 */
export async function GET(request: Request): Promise<Response> {
  try {
    return await serverContainer
      .resolve<ChatStreamRelay>(CHAT_STREAM_RELAY)
      .relayChatListStream({
        request,
      });
  } catch (error) {
    return createFailureJsonResponse(mapChatExceptionToFailure(error));
  }
}
